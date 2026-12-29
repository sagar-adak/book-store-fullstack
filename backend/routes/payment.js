const router = require("express").Router();
const crypto = require("crypto");
const mongoose = require("mongoose");

const Razorpay = require("../services/razorpay");
const Payment = require("../models/payment");
const Order = require("../models/order");
const User = require("../models/user");
const Book = require("../models/book");

const { authenticateToken } = require("./userAuth");


// Get authenticated username
const getUsername = (req) => {
    return req.user?.authClaims?.find(
        (claim) => claim.name
    )?.name;
};


// Create Razorpay Order
router.post(
    "/create-order",
    authenticateToken,
    async (req, res) => {
        try {
            const username = getUsername(req);

            if (!username) {
                return res.status(401).json({
                    message: "Unauthorized",
                });
            }

            const user = await User.findOne({ username });

            if (!user) {
                return res.status(404).json({
                    message: "User not found",
                });
            }

            if (!user.cart || user.cart.length === 0) {
                return res.status(400).json({
                    message: "Cart is empty",
                });
            }

            // Fetch books from database
            const books = await Book.find({
                _id: { $in: user.cart },
            });

            const bookMap = new Map(
                books.map((book) => [
                    book._id.toString(),
                    book,
                ])
            );

            // Validate books and prices
            const items = [];

            for (const bookId of user.cart) {
                const book = bookMap.get(bookId.toString());

                if (
                    !book ||
                    !Number.isFinite(book.price) ||
                    book.price < 0
                ) {
                    return res.status(400).json({
                        message: "Invalid book or price",
                    });
                }

                items.push({
                    book: book._id,
                    price: book.price,
                });
            }

            // Calculate total amount in paise
            const amount = items.reduce(
                (total, item) =>
                    total + Math.round(item.price * 100),
                0
            );

            if (!Number.isSafeInteger(amount) || amount < 100) {
                return res.status(400).json({
                    message: "Invalid payment amount",
                });
            }

            // Create Razorpay order
            const razorpayOrder = await Razorpay.orders.create({
                amount,
                currency: "INR",
                receipt: `receipt_${crypto.randomUUID().replace(/-/g, "")}`,
            });

            // Save pending payment in MongoDB
            await Payment.create({
                user: user._id,
                razorpayOrderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                status: "pending",
                items,
            });

            return res.status(201).json({
                success: true,
                key: process.env.RAZORPAY_KEY_ID,
                orderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
            });

        } catch (error) {
            console.error("Create payment error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to create payment order",
            });
        }
    }
);


// Verify Razorpay Payment
router.post(
    "/verify-payment",
    authenticateToken,
    async (req, res) => {
        let session;

        try {
            const username = getUsername(req);

            if (!username) {
                return res.status(401).json({
                    message: "Unauthorized",
                });
            }

            const {
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,
            } = req.body || {};

            // Validate payment details
            if (
                typeof razorpay_order_id !== "string" ||
                typeof razorpay_payment_id !== "string" ||
                typeof razorpay_signature !== "string" ||
                !/^[a-fA-F0-9]{64}$/.test(razorpay_signature)
            ) {
                return res.status(400).json({
                    message: "Invalid payment details",
                });
            }

            const user = await User.findOne({ username });

            if (!user) {
                return res.status(404).json({
                    message: "User not found",
                });
            }

            // Find payment belonging to authenticated user
            const payment = await Payment.findOne({
                razorpayOrderId: razorpay_order_id,
                user: user._id,
            });

            if (!payment) {
                return res.status(404).json({
                    message: "Payment order not found",
                });
            }

            // Generate expected signature
            const expectedSignature = crypto
                .createHmac(
                    "sha256",
                    process.env.RAZORPAY_KEY_SECRET
                )
                .update(
                    `${payment.razorpayOrderId}|${razorpay_payment_id}`
                )
                .digest("hex");

            // Secure signature comparison
            const isValidSignature = crypto.timingSafeEqual(
                Buffer.from(expectedSignature, "hex"),
                Buffer.from(razorpay_signature, "hex")
            );

            if (!isValidSignature) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment signature",
                });
            }

            // Fetch actual payment from Razorpay
            const razorpayPayment = await Razorpay.payments.fetch(
                razorpay_payment_id
            );

            // Verify payment details
            if (
                razorpayPayment.order_id !== payment.razorpayOrderId ||
                razorpayPayment.amount !== payment.amount ||
                razorpayPayment.currency !== payment.currency ||
                razorpayPayment.status !== "captured"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Payment is not confirmed",
                });
            }

            // Start database transaction
            session = await mongoose.startSession();

            let createdOrderIds = [];

            await session.withTransaction(async () => {

                const currentPayment = await Payment.findById(
                    payment._id
                ).session(session);

                // Prevent duplicate orders
                if (currentPayment.status === "paid") {

                    if (
                        currentPayment.razorpayPaymentId !==
                        razorpay_payment_id
                    ) {
                        throw new Error("Payment ID mismatch");
                    }

                    const existingOrders = await Order.find({
                        payment: currentPayment._id,
                    }).session(session);

                    createdOrderIds = existingOrders.map(
                        (order) => order._id
                    );

                    return;
                }

                // Create book orders
                const orders = await Order.create(
                    currentPayment.items.map((item) => ({
                        user: user._id,
                        book: item.book,
                        price: item.price,
                        status: "Order Placed",
                        paymentMethod: "ONLINE",
                        paymentStatus: "paid",
                        payment: currentPayment._id,
                    })),
                    { session }
                );

                createdOrderIds = orders.map(
                    (order) => order._id
                );

                // Update payment details
                currentPayment.razorpayPaymentId =
                    razorpay_payment_id;

                currentPayment.razorpaySignature =
                    razorpay_signature;

                currentPayment.status = "paid";

                await currentPayment.save({ session });

                // Remove only purchased books from cart
                const purchasedBookIds =
                    currentPayment.items.map(
                        (item) => item.book
                    );

                const updatedUser = await User.findByIdAndUpdate(
                    user._id,
                    {
                        $addToSet: {
                            orders: {
                                $each: createdOrderIds,
                            },
                        },
                        $pull: {
                            cart: {
                                $in: purchasedBookIds,
                            },
                        },
                    },
                    { session, new: true }
                );

                if (!updatedUser) {
                    throw new Error("User not found");
                }
            });

            return res.status(200).json({
                success: true,
                message: "Payment verified and order placed successfully",
                orders: createdOrderIds,
            });

        } catch (error) {
            console.error(
                "Payment verification error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Payment verification could not be completed",
            });

        } finally {
            if (session) {
                await session.endSession();
            }
        }
    }
);


module.exports = router;