const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const recommendBooks = async (userPrompt, books) => {

    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL,

        contents: `
            You are a book recommendation assistant.

            Recommend books only from the provided book list.

            User request:
            ${userPrompt}

            Available books:
            ${JSON.stringify(books)}

            Recommend suitable books and explain why.
            If no suitable books exist, say so.
        `
    });

    return response.text;
};

module.exports = recommendBooks;