import React, { useState } from "react";
import axios from "axios";

const BookRecommendation = () => {
    const [prompt, setPrompt] = useState("");
    const [recommendation, setRecommendation] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleRecommendation = async () => {
        if (!prompt.trim()) {
            setError("Please enter your book preference.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setRecommendation("");

            const response = await axios.post(
                "https://book-store-fullstack-1-0vro.onrender.com/api/ai/recommend",
                { prompt }
            );

            setRecommendation(response.data.recommendation);

        } catch (error) {
            console.error(error);

            setError(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-zinc-900 px-4 py-12">
            <div className="max-w-4xl mx-auto bg-zinc-800 rounded-2xl p-6 md:p-10">

                <h2 className="text-3xl font-bold text-yellow-400 mb-3">
                    AI Book Finder
                </h2>

                <p className="text-zinc-400 mb-6">
                    Discover your next favourite book with AI-powered
                    recommendations.
                </p>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Example: Suggest me an English book under 500 rupees"
                    className="w-full bg-zinc-900 text-white border border-zinc-600 rounded-lg p-4 outline-none focus:border-yellow-400 resize-none"
                    rows={4}
                />

                <button
                    onClick={handleRecommendation}
                    disabled={loading}
                    className="mt-4 w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
                >
                    {loading
                        ? "Finding books..."
                        : "Get AI Recommendation"}
                </button>

                {error && (
                    <p className="text-red-400 mt-4">
                        {error}
                    </p>
                )}

                {recommendation && (
                    <div className="mt-6 bg-zinc-900 p-5 rounded-lg border border-zinc-700">

                        <h3 className="text-xl font-semibold text-yellow-400 mb-3">
                            AI Recommendations
                        </h3>

                        <p className="text-zinc-200 whitespace-pre-wrap leading-relaxed">
                            {recommendation}
                        </p>

                    </div>
                )}

            </div>
        </div>
    );
};

export default BookRecommendation;