const mongoose = require('mongoose');


const User = new mongoose.Schema({
    username: {
        type: String,
        require: true,
        unique: true,
    },
    email: {
        type: String,
        require: true,
        unique: true,
    },
    password: {
        type: String,
        require: true,
    },
    address: {
        type: String,
        require: true,   
    },
    avatar: {
        type: String,
        default: "https://cdn-icons-png.flaticon.com/128/3177/3177440.png"
    },
    role:{
        type: String,
        default: "user",
        enum:["user","admin"],
    },
    favourites: [
        {
            type: mongoose.Types.ObjectId,
            ref: "books",
        },
    ],
     cart: [
        {
            type: mongoose.Types.ObjectId,
            ref: "books",
        },
    ],
     orders: [
        {
            type: mongoose.Types.ObjectId,
            ref: "order",
        },
    ],
},
 {timestamps: true}
);
module.exports = mongoose.model("user",User);