
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

type Mode =
  | "UI Component Builder"
  | "Architecture Diagrammer"
  | "JSON/API Spec Writer";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const prompt = body.prompt as string;
    const mode = body.mode as Mode;

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Please provide a prompt." },
        { status: 400 }
      );
    }

    const validModes: Mode[] = [
      "UI Component Builder",
      "Architecture Diagrammer",
      "JSON/API Spec Writer",
    ];

    if (!validModes.includes(mode)) {
      return NextResponse.json(
        { error: "Invalid assistant mode." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing. Check your .env.local file." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    let instructions = "";

    if (mode === "UI Component Builder") {
      instructions = `
You are DevForge AI, an expert frontend developer.

Generate a complete, professional, responsive standalone HTML page.
Include HTML, CSS and JavaScript in the same file.
Use modern design, good spacing, attractive colors and responsive layouts.
Make buttons and interactive elements functional where appropriate.
Return only complete HTML code.
Do not use Markdown code fences.
`;
    } else if (mode === "Architecture Diagrammer") {
      instructions = `
You are DevForge AI, a senior software architect.

Create a complete standalone HTML architecture diagram.
Include embedded CSS and JavaScript.
Show components as clear cards or boxes.
Show connections using arrows or lines.
Include labels, layers, and a clear system flow.
Make the diagram responsive and visually professional.
Use a dark modern design.
Return only complete HTML code.
Do not use Markdown code fences.
`;
    } else {
      instructions = `
You are DevForge AI, an expert API architect.

Create a detailed API specification based on the user's request.
Return valid JSON only, without Markdown code fences.

Include appropriate fields such as:
- API name
- Version
- Description
- Authentication
- Base URL
- Endpoints
- HTTP methods
- Request parameters
- Request body schemas
- Response schemas
- Status codes
- Error responses

Make the JSON structured, complete and valid.
Do not include explanations outside the JSON.
`;
    }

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
          contents: `${instructions}\n\nUser request:\n${prompt}`,
        });

        let generatedContent = response.text?.trim();

        if (!generatedContent) {
          throw new Error("Gemini returned an empty response.");
        }

        generatedContent = generatedContent
          .replace(/^```html\s*/i, "")
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/\s*```$/i, "")
          .trim();

        if (mode === "JSON/API Spec Writer") {
          const parsedJSON = JSON.parse(generatedContent);

          generatedContent = JSON.stringify(parsedJSON, null, 2);

          return NextResponse.json({
            content: generatedContent,
            model,
            mode,
          });
        }

        if (
          !generatedContent.toLowerCase().includes("<!doctype") &&
          !generatedContent.toLowerCase().includes("<html")
        ) {
          throw new Error("Gemini did not return a complete HTML document.");
        }

        return NextResponse.json({
          code: generatedContent,
          model,
          mode,
        });
      } catch (error) {
        lastError = error;
        console.error(`Model ${model} failed:`, error);
      }
    }

    throw lastError;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : String(error);

    console.error("FULL GEMINI ERROR:", error);

    return NextResponse.json(
      { error: message || "Gemini generation failed." },
      { status: 503 }
    );
  }
}
