const router = require("express").Router();
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");

const findAuthenticatedUser = async (req) => {
    const username = req.user?.authClaims?.find((claim) => claim.name)?.name;
    if (!username) return { error: { status: 401, message: "Authentication token does not identify a user" } };

    const user = await User.findOne({ username });
    if (!user) return { error: { status: 404, message: "Authenticated user was not found" } };
    return { user };
};

//put book to cart
router.put("/add-to-cart", authenticateToken, async (req, res) => {
    try {
        const { bookid } = req.headers;
        const result = await findAuthenticatedUser(req);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });
        const userData = result.user;
        const isBookincart = userData.cart.includes(bookid);
        if(isBookincart) {
            return res.json({
                status: "Success",
                message: "Book is allredy in cart",
            });
        }
        await User.findByIdAndUpdate(userData._id,{
            $push: { cart: bookid},
        });

        return res.json({
            status: "Success",
            message: "Book added to cart"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "An error occurred" });
    }
});

// remove from cart
router.put("/remove-from-cart/:bookid", authenticateToken, async (req, res) => {
    try {
        const { bookid } = req.params;
        const result = await findAuthenticatedUser(req);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });

        await User.findByIdAndUpdate(result.user._id,{
            $pull: { cart: bookid},
        });

        return res.json({
            status: "Success",
            message: "Book remove-from-cart"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "An error occurred" });
    }
});

// get cart of paticular user
router.put("/get-user-cart", authenticateToken, async (req, res) => {
    try {
        const result = await findAuthenticatedUser(req);
        if (result.error) return res.status(result.error.status).json({ message: result.error.message });

        const userData = await User.findById(result.user._id).populate("cart");
        const cart = userData.cart.reverse();

        return res.json({
            status: "Success",
            message: cart,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "An error occurred" });
    }
});


module.exports = router;
