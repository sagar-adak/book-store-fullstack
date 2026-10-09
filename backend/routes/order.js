const router = require("express").Router();
const { json } = require("express");
const mongoose = require("mongoose");
const Book = require("../models/book")
const Order = require("../models/order");
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");


//place order
router.post("/place-order", authenticateToken, async (req,res) => {
    let session;
    try {
        const username = req.user?.authClaims?.find((claim) => claim.name)?.name;
        if (!username) {
            return res.status(401).json({ message: "Authentication token does not identify a user" });
        }

        session = await mongoose.startSession();
        let createdOrderIds = [];

        await session.withTransaction(async () => {
            createdOrderIds = [];
            const user = await User.findOne({ username }).session(session);
            if (!user) {
                const error = new Error("Authenticated user was not found");
                error.status = 404;
                throw error;
            }

            const cart = user.cart || [];
            if (cart.length === 0) {
                const error = new Error("Cart is empty");
                error.status = 400;
                throw error;
            }

            const orders = await Order.create(
                cart.map((bookId) => ({ user: user._id, book: bookId })),
                { session }
            );
            createdOrderIds = orders.map((order) => order._id);

            user.orders.push(...createdOrderIds);
            user.cart = [];
            await user.save({ session });
        });

        return res.json({
            status: "Success",
            message: "Order placed successfully",
            orders: createdOrderIds,
        });
    } catch (error) {
        console.error("Failed to place order:", error.message);
        return res.status(error.status || 500).json({
            message: error.status ? error.message : "Unable to place order",
        });
    } finally {
        if (session) await session.endSession();
    }
});

// get order history of paticular user
router.get("/get-order-history", authenticateToken, async (req,res) => {
try {
    const username = req.user?.authClaims?.find((claim) => claim.name)?.name;
    if (!username) {
        return res.status(401).json({ message: "Authentication token does not identify a user" });
    }

    const user = await User.findOne({ username }).select("_id");
    if (!user) {
        return res.status(404).json({ message: "Authenticated user was not found" });
    }

    const orderData = await Order.find({ user: user._id })
        .populate("book")
        .sort({ createdAt: -1 });
    return res.json({
        status: "Success",
        data: orderData,
    });
    
} catch (error) {
    console.error("Failed to load order history:", error.message);
    res.status(500).json({ message: "Unable to load order history" });
}
});


// get-all-orders --admin
router.get("/get-all-orders", authenticateToken, async (req,res) => {
try {
    const userData = await Order.find()
    .populate({
        path: "book",
    })
    .populate({
        path: "user",
    })
    .sort({ cratedAt: -1});
    return res.json({
        status: "Success",
        data: userData,
    });
} catch (error) {
    console.log(error);
    res.status(500).json({ message: "An error occurred" });
}
});

//update order addmin
router.put("/update-status/:id", authenticateToken, async (req,res) => {
try {
    const { id } = req.params;
    await Order.findByIdAndUpdate(id, { status: req.body.status });
    return res.json({
        status: "Success",
        message: "Status update successfullay",
    });
} catch (error) {
     console.log(error);
    res.status(500).json({ message: "An error occurred" }); 
}
});

// update order status -- admin
router.put("/update-order-status/:orderId", authenticateToken, async (req, res) => {
  try {
    const { id } = req.headers;
    const admin = await User.findById(id);

    // Check role
    if (admin.role !== "admin") {
      return res.status(403).json({ message: "Access denied — Admin only." });
    }

    const { orderId } = req.params;
    const { status } = req.body;

    // Allowed statuses
    const VALID_STATUS = ["Order Placed", "Out for Delivery", "Delivered", "Cancelled"];
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found." });
    }

    return res.status(200).json({
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
