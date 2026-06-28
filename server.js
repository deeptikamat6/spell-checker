const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// Load dictionary
let words = fs.readFileSync("dictionary.txt", "utf-8")
    .split("\n")
    .map(w => w.trim().toLowerCase());

// Levenshtein Distance (Dynamic Programming)
function levenshtein(a, b) {
    let dp = Array(a.length + 1).fill(null)
        .map(() => Array(b.length + 1).fill(null));

    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;

            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }

    return dp[a.length][b.length];
}

// Check single word
app.post("/check", (req, res) => {
    const input = (req.body.word || "").toLowerCase().trim();

    if (!input) return res.json({ correct: false, suggestions: [] });

    if (words.includes(input)) {
        return res.json({ correct: true, suggestions: [] });
    }

    let suggestions = words.map(word => ({
        word,
        distance: levenshtein(input, word)
    }));

    suggestions.sort((a, b) => a.distance - b.distance);

    res.json({
        correct: false,
        suggestions: suggestions.slice(0, 5)
    });
});

// Check sentence
app.post("/check-sentence", (req, res) => {
    const text = (req.body.text || "").toLowerCase();

    const tokens = text.split(/\s+/);

    let result = tokens.map(word => {
        if (words.includes(word)) {
            return { word, correct: true };
        } else {
            let best = words
                .map(w => ({
                    word: w,
                    distance: levenshtein(word, w)
                }))
                .sort((a, b) => a.distance - b.distance)[0];

            return {
                word,
                correct: false,
                suggestion: best.word
            };
        }
    });

    res.json(result);
});

// Add new word
app.post("/add-word", (req, res) => {
    const newWord = (req.body.word || "").toLowerCase().trim();

    if (!newWord) {
        return res.json({ message: "Empty word ignored" });
    }

    if (!words.includes(newWord)) {
        words.push(newWord);
        fs.appendFileSync("dictionary.txt", "\n" + newWord);
    }

    res.json({ message: "Word added successfully" });
});

app.listen(5000, () => {
    console.log("✅ Server running on http://localhost:5000");
});