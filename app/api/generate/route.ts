
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

type Mode =
  | "UI Component Builder"
  | "Architecture Diagrammer"
  | "JSON/API Spec Writer";

function isTemporaryError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message : String(error);

  return /503|UNAVAILABLE|high demand|429|RESOURCE_EXHAUSTED|500|INTERNAL/i.test(
    message
  );
}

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

    if (prompt.length > 10000) {
      return NextResponse.json(
        { error: "Your prompt is too long. Maximum length is 10,000 characters." },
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
        { error: "Gemini API key is missing. Check your environment configuration." },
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
        console.log(`Starting streaming with ${model}`);

        const stream = await ai.models.generateContentStream({
          model,
          contents: `${instructions}\n\nUser request:\n${prompt}`,
        });

        const encoder = new TextEncoder();

        const readable = new ReadableStream({
          async start(controller) {
            try {
              for await (const chunk of stream) {
                const text = chunk.text;

                if (text) {
                  controller.enqueue(encoder.encode(text));
                }
              }

              controller.close();
            } catch (error) {
              console.error("Gemini streaming error:", error);
              controller.error(error);
            }
          },
        });

        return new Response(readable, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Model": model,
            "X-Assistant-Mode": mode,
          },
        });
      } catch (error) {
        lastError = error;

        console.error(`${model} failed:`, error);

        if (!isTemporaryError(error)) {
          break;
        }
      }
    }

    const message =
      lastError instanceof Error
        ? lastError.message
        : "All Gemini models are currently unavailable.";

    return NextResponse.json(
      {
        error: isTemporaryError(lastError)
          ? "AI service is temporarily busy. Please wait a moment and try again."
          : message,
      },
      { status: isTemporaryError(lastError) ? 503 : 500 }
    );
  } catch (error) {
    console.error("GEMINI API ERROR:", error);

    return NextResponse.json(
      {
        error: "An unexpected error occurred while generating your response.",
      },
      { status: 500 }
    );
  }
}
