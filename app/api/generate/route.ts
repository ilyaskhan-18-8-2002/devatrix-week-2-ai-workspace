
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Please provide a prompt." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const models = [
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3.8-flash",
    ];

    let lastError: unknown;

    for (const model of models) {
      try {
        console.log(`Trying Gemini model: ${model}`);

        const response = await ai.models.generateContent({
          model,
          contents: `You are DevForge AI, an expert UI developer.
Generate a complete standalone HTML page with embedded CSS and JavaScript.
Return only HTML code without Markdown fences.

User request: ${prompt}`,
        });

        const code = response.text?.trim();

        if (!code) {
          throw new Error("Gemini returned empty code.");
        }

        console.log(`Successful model: ${model}`);

        return NextResponse.json({ code, model });
      } catch (error) {
        lastError = error;
        console.error(`Model ${model} failed:`, error);
      }
    }

    throw lastError;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    console.error("FULL GEMINI ERROR:", error);

    return NextResponse.json(
      { error: message || "All Gemini models are unavailable." },
      { status: 503 }
    );
  }
}
