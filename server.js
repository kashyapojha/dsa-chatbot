import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const dsaKeywords = [
  "array","stack","queue","linked list","tree","graph",
  "recursion","searching","sorting","dynamic programming",
  "greedy","dfs","bfs","hash","heap","trie",
  "divide and conquer","backtracking","complexity"
];

app.post("/api/chat", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ answer: "❌ Please provide a question." });

    const lowerQ = question.toLowerCase();
    const isDSA = dsaKeywords.some(k => lowerQ.includes(k));
    if (!isDSA) return res.json({ answer: "❌ This chatbot only answers DSA-related questions." });

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const result = await model.generateContent({
      prompt: `
You are a DSA tutor. Only answer strictly DSA-related questions. 
Explain clearly and concisely with examples if necessary.
Do not answer any non-DSA question.

User question: "${question}"
      `,
      temperature: 0.2
    });

    const text = await result.response.text(); // Important: use result.response.text()
    res.json({ answer: text });

  } catch (err) {
    console.error("Error generating response:", err);
    res.status(500).json({ answer: "❌ Error generating response." });
  }
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
