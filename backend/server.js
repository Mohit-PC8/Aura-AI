// Load environment variables from .env file at the very start
require('dotenv').config();

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Gemini API constants
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

// API endpoint to handle questions from frontend
app.post('/api/ask', async (req, res) => {
  const { question } = req.body;

  if (!question || question.trim() === "") {
    return res.status(400).json({ error: "Question is required" });
  }

  try {
    const response = await axios.post(
      GEMINI_URL,
      {
        contents: [
          { 
            parts: [{ text: question }]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': GEMINI_API_KEY,
        }
      }
    );

    // Extract answer from Gemini API response
    const answer = response.data.candidates[0].content.parts[0].text;
    res.json({ answer });

  } catch (error) {
    console.error("Error contacting Gemini API:", error.response ? error.response.data : error.message);
    res.status(500).json({ error: "Error contacting Gemini API" });
  }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

