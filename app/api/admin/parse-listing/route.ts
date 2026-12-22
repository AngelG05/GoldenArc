import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  LISTING_PARSER_SYSTEM_INSTRUCTION,
  ParsedListingSchema,
  RESPONSE_JSON_SCHEMA,
} from "@/lib/ai/listing-parser-schema";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const RequestSchema = z.object({
  text: z.string().trim().min(10).max(4000),
});

function errorStatus(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;
  const candidate = error as { status?: unknown; code?: unknown };
  const status = candidate.status ?? candidate.code;
  return typeof status === "number" ? status : null;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message.toLowerCase() : "";
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedRequest = RequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: "Paste between 10 and 4,000 characters of listing text." },
      { status: 400 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const response = await ai.models.generateContent({
      model,
      contents: parsedRequest.data.text,
      config: {
        systemInstruction: LISTING_PARSER_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
        maxOutputTokens: 1500,
      },
    });

    if (response.candidates?.[0]?.finishReason === "MAX_TOKENS") {
      return NextResponse.json(
        { error: "The listing response was too long. Please shorten the pasted text and try again." },
        { status: 422 }
      );
    }

    const responseText = response.text?.trim();
    if (!responseText) {
      return NextResponse.json(
        { error: "The AI returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    let json: unknown;
    try {
      json = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: "The AI returned an invalid listing response. Please try again." },
        { status: 502 }
      );
    }

    const validated = ParsedListingSchema.safeParse(json);
    if (!validated.success) {
      console.error("Listing parser response validation failed:", validated.error.issues);
      return NextResponse.json(
        { error: "The AI returned data that does not match the listing form. Please try again." },
        { status: 422 }
      );
    }

    return NextResponse.json({ data: validated.data });
  } catch (error) {
    const status = errorStatus(error);
    const message = errorText(error);

    if (status === 429 || message.includes("rate limit") || message.includes("quota")) {
      return NextResponse.json(
        { error: "AI request limit reached. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    if (status === 401 || status === 403) {
      return NextResponse.json(
        { error: "Gemini rejected the server credentials. Check key activation and Gemini API access." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: "Unable to parse this listing right now. Please try again." },
      { status: 502 }
    );
  }
}
