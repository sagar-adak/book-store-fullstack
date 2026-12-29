const mongoose = require("mongoose");

const order = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "books",
      required: true,
    },

    price: {
      type: Number,
      min: 0,
    },

    status: {
      type: String,
      default: "Order Placed",
      enum: [
        "Order Placed",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "ONLINE"],
      default: "COD",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "payment",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("order", order);