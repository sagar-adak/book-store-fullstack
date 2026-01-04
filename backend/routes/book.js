const router = require("express").Router();
const User = require("../models/user");
const jwt = require("jsonwebtoken");
const Book = require("../models/book")
const { authenticateToken } = require("./userAuth");
// const user = require("../models/user");


//add book --admin
router.post("/add-book", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const user = await User.findById(id);
        if (user.role !== "admin") {
            return res.status(400).json({ message: "You are not having access to perform admin work" });
        }
        const book = new Book({
            url: req.body.url,
            title: req.body.title,
            author: req.body.author,
            price: req.body.price,
            desc: req.body.desc,
            language: req.body.language,
        });
        await book.save();
        res.status(200).json({ message: "Book addes successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
});

//update-book --admi
router.put("/update-book", authenticateToken, async (req, res) => {
    try {
        const { bookid } = req.headers;

        const updatedBook = await Book.findByIdAndUpdate(
            bookid,
            {
                url: req.body.url,
                title: req.body.title,
                author: req.body.author,
                price: req.body.price,
                desc: req.body.desc,
                language: req.body.language,
            },
            { new: true } // updated book return karega
        );

        if (!updatedBook) {
            return res.status(404).send("Book not found!");
        }

        
        return res.status(200).json("Book updated successfully!");
    } catch (err) {
        res.status(500).json({ message: "Internal server error" });
    }
});

//delete-book --admin
router.delete("/delete-book/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await Book.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Book deleted successfully!",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});


//get all books
router.get("/get-all-books", async (req,res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        return res.json({
            status: "Success",
            data: books,
        });
    } catch (error) {
         console.log(error);
        res.status(500).json({ message: "An error occurred" });
    }
});

//get recently added books limit-4
router.get("/get-recently-books", async (req,res) => {
try {
    const books = await Book.find().sort({ createdAt: -1 }).limit(4);
    return res.json({
            status: "Success",
            data: books,
        });
} catch (error) {
     console.log(error);
    res.status(500).json({ message: "An error occurred" });
}
});

//get book by id
router.get("/get-book-by-id/:id", async (req,res) => {
try {
    const { id } = req.params;
    const book = await Book.findById(id);
        return res.json({
            status: "Success",
            data: book,
        });
} catch (error) {
    console.log(error);
    res.status(500).json({ message: "An error occurred" });
};
});




module.exports = router;