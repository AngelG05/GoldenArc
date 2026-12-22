import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  ALLOWED_AUDIO_MIME_TYPES,
  AUDIO_RESPONSE_JSON_SCHEMA,
  LISTING_PARSER_SYSTEM_INSTRUCTION,
  ParsedAudioListingSchema,
  type ParsedListing,
} from "@/lib/ai/listing-parser-schema";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 3.5 * 1024 * 1024;
const AUDIO_SYSTEM_INSTRUCTION = `${LISTING_PARSER_SYSTEM_INSTRUCTION}

For this audio request, first produce a clean verbatim transcript of the spoken property details in English/Hinglish. Preserve spoken measurements, locations, and prices accurately. Omit broker or owner names, phone numbers, WhatsApp numbers, and email addresses from both transcript and listing. Then populate listing strictly from facts heard in the audio. If the clip is silent or contains no property details, return transcript as an empty string and an otherwise empty listing (use purpose "buy", null scalars, and empty arrays).`;

function normalizeMimeType(value: string): string {
  const mimeType = value.split(";", 1)[0]?.trim().toLowerCase() ?? "";
  return mimeType === "audio/x-m4a" ? "audio/m4a" : mimeType;
}

function errorStatus(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;
  const candidate = error as { status?: unknown; code?: unknown };
  const status = candidate.status ?? candidate.code;
  return typeof status === "number" ? status : null;
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message.toLowerCase() : "";
}

function hasPropertyDetails(listing: ParsedListing): boolean {
  return Boolean(
    listing.title || listing.property_type || listing.location_zone || listing.address_detail ||
      listing.price_inr !== null || listing.price_display || listing.area_value !== null ||
      listing.area_unit || listing.bedrooms !== null || listing.bathrooms !== null ||
      listing.facing || listing.road_width || listing.possession_status || listing.approval_status ||
      listing.rera_number || listing.description || listing.highlights.length || listing.nearby_landmarks.length
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid audio upload." }, { status: 400 });
  }

  const audio = formData.get("audio");
  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "Attach an audio recording to continue." }, { status: 400 });
  }
  if (audio.size === 0) {
    return NextResponse.json({ error: "The recording was empty. Please try again." }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Recording is too large. Please make a shorter recording and try again." },
      { status: 413 }
    );
  }

  const mimeType = normalizeMimeType(audio.type);
  if (!(ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return NextResponse.json(
      { error: "This audio format is not supported. Please use your browser's default recording format." },
      { status: 415 }
    );
  }

  try {
    const base64Audio = Buffer.from(await audio.arrayBuffer()).toString("base64");
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const response = await ai.models.generateContent({
      model,
      contents: {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64Audio } },
          { text: "Transcribe this Chandigarh Tricity real estate voice note and extract the structured listing fields." },
        ],
      },
      config: {
        systemInstruction: AUDIO_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseJsonSchema: AUDIO_RESPONSE_JSON_SCHEMA,
        maxOutputTokens: 2200,
      },
    });

    if (response.candidates?.[0]?.finishReason === "MAX_TOKENS") {
      return NextResponse.json(
        { error: "The audio response was too long. Please make a shorter recording and try again." },
        { status: 422 }
      );
    }
    const responseText = response.text?.trim();
    if (!responseText) {
      return NextResponse.json({ error: "The AI returned an empty response. Please try again." }, { status: 502 });
    }

    let json: unknown;
    try {
      json = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: "The AI returned an invalid audio response. Please try again." },
        { status: 502 }
      );
    }

    const validated = ParsedAudioListingSchema.safeParse(json);
    if (!validated.success) {
      console.error("Audio listing parser response validation failed:", validated.error.issues);
      return NextResponse.json(
        { error: "The AI returned data that does not match the listing form. Please try again." },
        { status: 422 }
      );
    }
    if (!validated.data.transcript && !hasPropertyDetails(validated.data.listing)) {
      return NextResponse.json(
        { error: "No property details heard—try speaking closer to the mic." },
        { status: 422 }
      );
    }
    return NextResponse.json({ transcript: validated.data.transcript, data: validated.data.listing });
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
      { error: "Unable to process this recording right now. Please try again." },
      { status: 502 }
    );
  }
}
