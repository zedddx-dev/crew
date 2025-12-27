import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export async function llmSummarize(text) {
  try {
    const prompt = `Summarize the following text concisely:\n\n${text}`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const summary = response.text();

    return summary;
  } catch (error) {
    console.error("Gemini Summarization Error:", error);
    throw error;
  }
}
