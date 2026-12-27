const router = require("express").Router();
const Book = require("../models/book");
const recommendBooks = require("../services/gemini");

router.post("/recommend", async (req, res) => {
    try {

        const { prompt } = req.body;

        if (typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                message: "Prompt is required"
            });
        }

        
        const books = await Book.find()
            .select("title author price desc language")
            .limit(50)
            .lean();

        // Gemini API call
        const recommendation = await recommendBooks(
            prompt,
            books
        );

        // Response
        res.status(200).json({
            success: true,
            recommendation: recommendation
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Internal Server Error"
        });
    }
});

module.exports = router;