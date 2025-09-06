import { NextApiRequest, NextApiResponse } from "next";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { userMessage, questions } = req.body;

    if (!userMessage || !questions) {
      return res.status(400).json({ message: "userMessage and questions are required" });
    }

    // Combine questions and userMessage into a prompt
    const prompt = `
You are an AI interviewer. The interview questions are:
${questions.map((q: string, i: number) => `${i + 1}. ${q}`).join("\n")}

The candidate just said: "${userMessage}"

Respond appropriately as the interviewer would, keeping it professional and concise.
`;

    const { text: answer } = await generateText({
      model: google("gemini-2.0-flash-001"), // your free Gemini model
      prompt,
    });

    res.status(200).json({ answer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
