const router = require("express").Router();
const { json } = require("express");
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");

//add book to favourites
router.put("/add-book-to-favourites", authenticateToken, async (req,res) => {
 try {
    const { bookid , id} = req.headers;
    const userData = await User.findById(id);
    const BookFavourites = userData.favourites.includes(bookid);
    if (BookFavourites) {
        return res.status(200).json({ message: "Book is alredy in favourites"});
    }
    await User.findByIdAndUpdate(id, {$push: { favourites: bookid }});
    return res.status(200).json({ message: "Book added to favourites"});
 } catch (error) {
    res.status(500).json({ message: "Internal server error" });
 }
});

//remove book to favourites
// remove book from favourites
router.put("/remove-book-to-favourites", authenticateToken, async (req, res) => {
  try {
    const { bookid, id } = req.headers;

    console.log(bookid, id);

    const userData = await User.findById(id);

    const bookFavourites = userData.favourites.includes(bookid);

    if (bookFavourites) {
      await User.findByIdAndUpdate(id, {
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
    const { id } = req.headers;
    const userData = await User.findById(id).populate("favourites");
    const favouritesbook = userData.favourites;
    return res.json({
        status: "Success",
        data: favouritesbook,
    });
} catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
}
} );
module.exports = router;
