import { z } from "zod";

export const PURPOSE_VALUES = ["buy", "rent", "investment"] as const;
export const PROPERTY_TYPE_VALUES = [
  "plot",
  "kothi",
  "builder_floor",
  "flat",
  "commercial_sco",
  "agricultural_land",
] as const;
export const LOCATION_ZONE_VALUES = [
  "Mohali",
  "Aerocity",
  "IT City",
  "New Chandigarh",
  "Zirakpur",
  "Kharar",
  "Panchkula",
  "Chandigarh",
] as const;
export const AREA_UNIT_VALUES = [
  "Marla",
  "Kanal",
  "Sq. Yards",
  "Sq. Ft.",
  "Acres",
] as const;
export const POSSESSION_STATUS_VALUES = [
  "ready_to_move",
  "under_construction",
  "new_launch",
] as const;

const nullableString = z.string().nullable();
const nullableNumber = z.number().nullable();
const nullableInteger = z.number().int().nullable();

export const ParsedListingSchema = z.object({
  title: nullableString,
  purpose: z.enum(PURPOSE_VALUES),
  property_type: z.enum(PROPERTY_TYPE_VALUES).nullable(),
  location_zone: z.enum(LOCATION_ZONE_VALUES).nullable(),
  address_detail: nullableString,
  price_inr: nullableInteger,
  price_display: nullableString,
  area_value: nullableNumber,
  area_unit: z.enum(AREA_UNIT_VALUES).nullable(),
  bedrooms: nullableInteger,
  bathrooms: nullableInteger,
  facing: nullableString,
  road_width: nullableString,
  possession_status: z.enum(POSSESSION_STATUS_VALUES).nullable(),
  approval_status: nullableString,
  rera_number: nullableString,
  description: nullableString,
  highlights: z.array(z.string()),
  nearby_landmarks: z.array(
    z.object({
      name: z.string(),
      distance: z.string(),
    })
  ),
});

export type ParsedListing = z.infer<typeof ParsedListingSchema>;

export const LISTING_PARSER_SYSTEM_INSTRUCTION = `You extract structured real-estate listing data from messy English, Hinglish, or Punjabi-English broker messages for the Chandigarh Tricity.

Use only stated facts. Never invent dimensions, approvals, distances, RERA numbers, or any other listing detail. Use null for missing scalar values and [] for missing highlights and landmarks. Remove broker or owner names, phone numbers, WhatsApp numbers, and email addresses from title, description, and highlights.

Purpose defaults to "buy" unless rent/lease is stated; use "investment" only for an explicit investment/yield listing. Convert price: 1 Cr = 10000000; 1 Lakh/L = 100000. For rent, use purpose "rent" and a clean monthly price_display such as "₹45,000 / month". For ranges or "on call", price_inr must be null and price_display must preserve clean stated text.

Normalize area units exactly: gaj/sq yd/sq yds -> "Sq. Yards"; sqft/sq ft/sq.ft -> "Sq. Ft."; use "Marla", "Kanal", or "Acres" where stated. Map kothi/independent house/villa -> kothi; builder floor -> builder_floor; flat/apartment/BHK -> flat; SCO/SCF/showroom/shop -> commercial_sco; plot -> plot; agricultural land/farmland/khet -> agricultural_land. Map a stated Tricity zone only to Mohali, Aerocity, IT City, New Chandigarh, Zirakpur, Kharar, Panchkula, or Chandigarh.

Write a crisp factual title and a 2-4 sentence factual description when sufficient facts are present. Return at most 6 concise highlights with no emojis or bullets. Include nearby landmarks only when explicitly stated; use an empty distance string when the landmark is stated without a distance.`;

const nullable = (type: "string" | "number" | "integer") => ({
  type: [type, "null"],
});

/** JSON Schema passed directly to Gemini; keep in sync with ParsedListingSchema. */
export const RESPONSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: nullable("string"),
    purpose: { type: "string", enum: PURPOSE_VALUES },
    property_type: { type: ["string", "null"], enum: [...PROPERTY_TYPE_VALUES, null] },
    location_zone: { type: ["string", "null"], enum: [...LOCATION_ZONE_VALUES, null] },
    address_detail: nullable("string"),
    price_inr: nullable("integer"),
    price_display: nullable("string"),
    area_value: nullable("number"),
    area_unit: { type: ["string", "null"], enum: [...AREA_UNIT_VALUES, null] },
    bedrooms: nullable("integer"),
    bathrooms: nullable("integer"),
    facing: nullable("string"),
    road_width: nullable("string"),
    possession_status: {
      type: ["string", "null"],
      enum: [...POSSESSION_STATUS_VALUES, null],
    },
    approval_status: nullable("string"),
    rera_number: nullable("string"),
    description: nullable("string"),
    highlights: { type: "array", items: { type: "string" } },
    nearby_landmarks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          distance: { type: "string" },
        },
        required: ["name", "distance"],
      },
    },
  },
  required: [
    "title",
    "purpose",
    "property_type",
    "location_zone",
    "address_detail",
    "price_inr",
    "price_display",
    "area_value",
    "area_unit",
    "bedrooms",
    "bathrooms",
    "facing",
    "road_width",
    "possession_status",
    "approval_status",
    "rera_number",
    "description",
    "highlights",
    "nearby_landmarks",
  ],
} as const;

export const ParsedAudioListingSchema = z.object({
  transcript: z.string().trim().max(4000),
  listing: ParsedListingSchema,
});

export type ParsedAudioListing = z.infer<typeof ParsedAudioListingSchema>;

export const AUDIO_RESPONSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    transcript: { type: "string" },
    listing: RESPONSE_JSON_SCHEMA,
  },
  required: ["transcript", "listing"],
} as const;

export const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/webm",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/ogg",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-aac",
  "audio/flac",
  "audio/pcm",
] as const;
