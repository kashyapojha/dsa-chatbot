import dotenv from "dotenv";
dotenv.config();

import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';

const ai = new GoogleGenAI({ apiKey: process.env.GENAI_API_KEY });
const History = [];

// List of DSA keywords
const dsaKeywords = [
  "array", "stack", "queue", "linked list", "tree", "graph",
  "recursion", "searching", "sorting", "dynamic programming",
  "greedy", "dfs", "bfs", "hash", "heap", "trie",
  "divide and conquer", "backtracking", "complexity"
];

async function Chatting(userQuestion) {

  const lowerQ = userQuestion.toLowerCase();
  const isDSA = dsaKeywords.some(k => lowerQ.includes(k));

  if (!isDSA) {
    console.log("\n❌ This chatbot only answers DSA-related questions.\n");
    return;
  }

  History.push({
    role: 'user',
    parts: [{ text: userQuestion }]
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: History,
      config: {
        systemInstruction: `You are a DSA (Data Structures & Algorithms) tutor.
        Only answer questions strictly related to DSA. 
        Give clear, concise explanations with examples if needed. 
        Reject any question unrelated to DSA topics.`
      },
    });

    const text = response.text;
    History.push({
      role: 'model',
      parts: [{ text }]
    });

    console.log("\n🤖 Answer:\n" + text + "\n");

    // Optional: truncate history to last 20 messages
    if (History.length > 20) History.splice(0, 2);

  } catch (err) {
    console.error("\n❌ Error generating response:", err, "\n");
  }
}

async function main() {
  console.log("💻 Welcome to DSA Chatbot! Ask any DSA question.\n");

  while (true) {
    const userQuestion = readlineSync.question("You: ");
    await Chatting(userQuestion);
  }
}

main();
