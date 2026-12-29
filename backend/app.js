const express = require('express');
const app = express();
const cors = require("cors");
require("dotenv").config();
require("./conn/conn");

const user = require("./routes/user");
const Book = require("./routes/book");
const Favourites = require("./routes/favourites");
const Cart = require("./routes/cart");
const Order = require("./routes/order");
const ai = require("./routes/ai");
const payment = require("./routes/payment");
PORT = process.env.PORT

app.use(cors());
app.use(express.json());
//routes
app.use("/api/v1", user);
app.use("/api/v1", Book);
app.use("/api/v1", Favourites);
app.use("/api/v1", Cart);
app.use("/api/v1", Order);
app.use("/api/ai", ai);
app.use("/api/payment", payment);
//creating Port
app.listen(process.env.PORT, () => {
    console.log(`The app is running on http://localhost:${PORT}`);
});

app.get("/", (req, res) => {
  res.send("Book Store Backend is running successfully!");
});