const router = require("express").Router();
const mongoose = require("mongoose");
const Book = require("../models/book");
const Order = require("../models/order");
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");

// Get authenticated username
const getUsername = (req) => {
    return req.user?.authClaims?.find((claim) => claim.name)?.name;
};

// Admin authorization middleware
const requireAdmin = async (req, res, next) => {
    try {
        const username = getUsername(req);

        if (!username) {
            return res.status(401).json({
                message: "Unauthorized",
            });
        }

        const admin = await User.findOne({ username });

        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                message: "Access denied - Admin only",
            });
        }

        next();
    } catch (error) {
        return res.status(500).json({
            message: "Authorization failed",
        });
    }
};


// Place order - Cash on Delivery
router.post("/place-order", authenticateToken, async (req, res) => {
    let session;
    try {
        const username = getUsername(req);

        if (!username) {
            return res.status(401).json({
                message: "Unauthorized",
            });
        }

        const { paymentMethod = "COD" } = req.body || {};

        // Online payment must use payment API
        if (paymentMethod !== "COD") {
            return res.status(400).json({
                message: "Use the payment API for online payments",
            });
        }

        session = await mongoose.startSession();

        let createdOrderIds = [];

        await session.withTransaction(async () => {
            createdOrderIds = [];

            const user = await User.findOne({ username })
                .session(session);

            if (!user) {
                const error = new Error("User not found");
                error.status = 404;
                throw error;
            }

            const cart = user.cart || [];

            if (cart.length === 0) {
                const error = new Error("Cart is empty");
                error.status = 400;
                throw error;
            }

            // Get book details from database
            const books = await Book.find({
                _id: { $in: cart },
            }).session(session);

            const bookMap = new Map(
                books.map((book) => [
                    book._id.toString(),
                    book,
                ])
            );

            // Prepare order data
            const orderData = cart.map((bookId) => {
                const book = bookMap.get(bookId.toString());

                if (!book) {
                    const error = new Error("Book not found");
                    error.status = 404;
                    throw error;
                }

                if (
                    !Number.isFinite(book.price) ||
                    book.price < 0
                ) {
                    const error = new Error("Invalid book price");
                    error.status = 400;
                    throw error;
                }

                return {
                    user: user._id,
                    book: book._id,
                    price: book.price,
                    status: "Order Placed",
                    paymentMethod: "COD",
                    paymentStatus: "pending",
                    payment: null,
                };
            });

            // Create orders
            const orders = await Order.create(
                orderData,
                { session }
            );

            createdOrderIds = orders.map(
                (order) => order._id
            );

            // Update user orders and clear cart
            user.orders.push(...createdOrderIds);
            user.cart = [];

            await user.save({ session });
        });

        return res.status(200).json({
            status: "Success",
            message: "COD order placed successfully",
            orders: createdOrderIds,
        });
    } catch (error) {
        console.error("Failed to place order:", error.message);
        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "Unable to place order",
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
});


// Get order history of authenticated user
router.get("/get-order-history", authenticateToken, async (req, res) => {
    try {
        const username = getUsername(req);

        if (!username) {
            return res.status(401).json({
                message: "Unauthorized",
            });
        }
        const user = await User.findOne({ username })
            .select("_id");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }
        const orderData = await Order.find({
            user: user._id,
        })
            .populate("book")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            status: "Success",
            data: orderData,
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Unable to load order history",
        });
    }
});


// Get all orders - Admin only
router.get(
    "/get-all-orders",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const orderData = await Order.find()
                .populate("book")
                .populate("user", "username email address")
                .sort({ createdAt: -1 });

            return res.status(200).json({
                status: "Success",
                data: orderData,
            });

        } catch (error) {
            console.error(error.message);

            return res.status(500).json({
                message: "Unable to load orders",
            });
        }
    }
);


// Common order status update function
const updateOrderStatus = async (req, res) => {
    try {
        const orderId = req.params.orderId || req.params.id;
        const { status } = req.body || {};

        const VALID_STATUS = [
            "Order Placed",
            "Out for Delivery",
            "Delivered",
            "Cancelled",
        ];

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID",
            });
        }

        if (!VALID_STATUS.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status",
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { status },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order not found",
            });
        }

        return res.status(200).json({
            status: "Success",
            message: "Order status updated successfully",
            order: updatedOrder,
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Unable to update order status",
        });
    }
};


// Update order status - Admin only
router.put(
    "/update-status/:id",
    authenticateToken,
    requireAdmin,
    updateOrderStatus
);


// Existing endpoint - Admin only
router.put(
    "/update-order-status/:orderId",
    authenticateToken,
    requireAdmin,
    updateOrderStatus
);


module.exports = router;