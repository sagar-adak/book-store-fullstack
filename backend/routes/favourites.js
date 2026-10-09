const router = require("express").Router();
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");

const findAuthenticatedUser = async (req, res) => {
    const username = req.user?.authClaims?.find((claim) => claim.name)?.name;
    if (!username) {
        res.status(401).json({ message: "Authentication token does not identify a user" });
        return null;
    }

    const user = await User.findOne({ username });
    if (!user) {
        res.status(404).json({ message: "Authenticated user was not found" });
        return null;
    }
    return user;
};

//add book to favourites
router.put("/add-book-to-favourites", authenticateToken, async (req,res) => {
 try {
    const { bookid } = req.headers;
    const userData = await findAuthenticatedUser(req, res);
    if (!userData) return;
    const BookFavourites = userData.favourites.includes(bookid);
    if (BookFavourites) {
        return res.status(200).json({ message: "Book is alredy in favourites"});
    }
    await User.findByIdAndUpdate(userData._id, {$push: { favourites: bookid }});
    return res.status(200).json({ message: "Book added to favourites"});
 } catch (error) {
    res.status(500).json({ message: "Internal server error" });
 }
});

//remove book to favourites
// remove book from favourites
router.put("/remove-book-to-favourites", authenticateToken, async (req, res) => {
  try {
    const { bookid } = req.headers;
    const userData = await findAuthenticatedUser(req, res);
    if (!userData) return;

    const bookFavourites = userData.favourites.includes(bookid);

    if (bookFavourites) {
      await User.findByIdAndUpdate(userData._id, {
        $pull: { favourites: bookid }
      });
    } else {
      return res.status(400).json({ message: "Book is not in favourites" });
    }

    return res.status(200).json({ message: "Book removed from favourites" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});


// get Favourites Book from a paticular user
router.get("/get-Favourites-Book", authenticateToken, async (req,res) => {
try {
    const user = await findAuthenticatedUser(req, res);
    if (!user) return;
    const userData = await User.findById(user._id).populate("favourites");
    const favouritesbook = userData.favourites || [];
    return res.json({
        status: "Success",
        data: favouritesbook,
    });
} catch (error) {
    console.error("Failed to load favourite books:", error.message);
    res.status(500).json({ message: "Unable to load favourite books" });
}
} );
module.exports = router;
