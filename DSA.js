import dotenv from 'dotenv';
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/api/chat", async (req, res) => {
  const { question } = req.body;

  // Keyword filtering: if not a DSA keyword, reject
  const dsaKeywords = [
    "array", "stack", "queue", "linked list", "tree", "graph", "recursion",
    "searching", "sorting", "dynamic programming", "greedy", "dfs", "bfs",
    "hash", "heap", "trie", "divide and conquer", "backtracking", "complexity"
  ];

  const lowerQ = question.toLowerCase();
  const isDSA = dsaKeywords.some(k => lowerQ.includes(k));

  if (!isDSA) {
    return res.json({
      answer: "❌ This chatbot is designed to answer only DSA-related questions. Please ask a valid DSA topic like arrays, trees, graphs, etc."
    });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are a DSA (Data Structures and Algorithms) tutor. Only answer questions strictly related to DSA concepts. 
      Do not answer any question unrelated to DSA. If a user asks something outside of DSA (like about plants or general topics), reply:
      "❌ This chatbot only answers questions related to DSA topics. Please try again."

      User asked: "${question}"

      Provide a clear, concise explanation in Markdown format.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    res.json({ answer: text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ answer: "Error occurred while generating response." });
  }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
