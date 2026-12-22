import { hasText } from "@/lib/constants";

/**
 * Normalizes a phone/WhatsApp number for wa.me links.
 * Strips all non-digits. Prefixes Indian country code (91) when exactly 10 digits.
 * Returns null if blank or fewer than 10 digits.
 */
export function normalizeWhatsAppNumber(raw?: string | null): string | null {
  if (!hasText(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length > 10 && digits.length <= 15) {
    return digits;
  }
  return null;
}

/**
 * Builds a pre-filled https://wa.me/<number>?text=... URL.
 * Returns null if whatsapp_number is blank or invalid.
 */
export function buildWhatsAppUrl(
  rawNumber?: string | null,
  message?: string
): string | null {
  const normalized = normalizeWhatsAppNumber(rawNumber);
  if (!normalized) return null;

  const base = `https://wa.me/${normalized}`;
  if (!hasText(message)) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function buildGeneralInquiryMessage(businessName?: string | null): string {
  const target = hasText(businessName) ? ` with ${businessName.trim()}` : "";
  return `Hello, I would like to inquire about available properties${target}.`;
}

export function buildPropertyInquiryMessage(
  propertyTitle: string,
  propertySlug?: string | null
): string {
  const ref = hasText(propertySlug) ? ` (Ref: ${propertySlug.trim()})` : "";
  return `Hello, I am interested in "${propertyTitle.trim()}"${ref}. Please share more details and site visit availability.`;
}

export function buildNriInquiryMessage(businessName?: string | null): string {
  const target = hasText(businessName) ? ` at ${businessName.trim()}` : "";
  return `Hello, I am an NRI buyer/investor seeking assistance from the NRI Desk${target}.`;
}

export function buildSellPropertyMessage(businessName?: string | null): string {
  const target = hasText(businessName) ? ` with ${businessName.trim()}` : "";
  return `Hello, I would like to list my property for sale${target}.`;
}

