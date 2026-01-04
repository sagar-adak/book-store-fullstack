const router = require("express").Router();
const { json } = require("express");
const Book = require("../models/book")
const Order = require("../models/order");
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");


//place order
router.post("/place-order", authenticateToken, async (req,res) => {
    try {
        const { id } = req.headers;
        // Load user's cart from DB (frontend does not send cart in body)
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        const cart = user.cart || [];
        if (!Array.isArray(cart) || cart.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const createdOrderIds = [];
        for (const bookId of cart) {
            const newOrder = new Order({ user: id, book: bookId });
            const orderDataFromDb = await newOrder.save();
            createdOrderIds.push(orderDataFromDb._id);
        }

        // Save all order ids to user.orders and clear the cart
        await User.findByIdAndUpdate(id, {
            $push: { orders: { $each: createdOrderIds } },
            $set: { cart: [] },
        });

        return res.json({
            status: "Success",
            message: "Order placed successfully",
            orders: createdOrderIds,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "An error occurred" });
    }
});

// get order history of paticular user
router.get("/get-order-history", authenticateToken, async (req,res) => {
try {
    const { id } = req.headers;
    const userData = await User.findById(id).populate({
        path: "orders",
        populate: { path: "book"},
    });

    const orderData = userData.orders.reverse();
    return res.json({
        status: "Success",
        data: orderData,
    });
    
} catch (error) {
    console.log(error);
    res.status(500).json({ message: "An error occurred" });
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