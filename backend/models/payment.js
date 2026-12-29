const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
    },

    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
    },

    razorpaySignature: {
      type: String,
      select: false,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: "INR",
    },

    status: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    items: [
    {
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "books",
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
    },
],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("payment", paymentSchema);