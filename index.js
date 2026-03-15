const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 10000;

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());

// Gemini API Key from env
const geminiApiKey = process.env.GEMINI_API_KEY;
if (!geminiApiKey) {
  console.error('GEMINI_API_KEY not set in .env');
  process.exit(1);
}

// Proxy endpoint (same as Firebase function)
app.post('/', async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).send("Bad Request: 'prompt' is required.");
  }

const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`;

  try {
    const geminiResponse = await axios.post(url, {
      contents: [{ parts: [{ text: prompt }] }],
    }, {
      headers: { 'Content-Type': 'application/json' },
    });

    res.status(200).json(geminiResponse.data);
  } catch (error) {
    console.error('Gemini API error:', error.message);
    const statusCode = error.response?.status || 500;
    const errorBody = error.response?.data || { error: 'Internal Server Error' };
    res.status(statusCode).json(errorBody);
  }
});

app.listen(PORT, () => {
  console.log(`Gemini Proxy running on port ${PORT}`);
});

