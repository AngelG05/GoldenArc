import { hasText } from "@/lib/constants";

export type ParsedVideo =
  | { kind: "iframe"; src: string; provider: "youtube" | "vimeo" }
  | { kind: "file"; src: string };

/**
 * Safely parses a video URL into an embeddable YouTube/Vimeo iframe URL
 * or direct HTML5 video file source. Returns null if blank or unsupported.
 */
export function parseVideoUrl(raw?: string | null): ParsedVideo | null {
  if (!hasText(raw)) return null;
  const trimmed = raw.trim();

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  // YouTube
  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    if (id && /^[\w-]{6,20}$/.test(id)) {
      return {
        kind: "iframe",
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        provider: "youtube",
      };
    }
    return null;
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    let id = parsed.searchParams.get("v");
    if (!id) {
      const match = parsed.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,20})/);
      id = match?.[1] ?? null;
    }
    if (id && /^[\w-]{6,20}$/.test(id)) {
      return {
        kind: "iframe",
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        provider: "youtube",
      };
    }
    return null;
  }

  // Vimeo
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const match = parsed.pathname.match(/\/(?:video\/)?(\d{5,15})/);
    const id = match?.[1];
    if (id) {
      return {
        kind: "iframe",
        src: `https://player.vimeo.com/video/${id}`,
        provider: "vimeo",
      };
    }
    return null;
  }

  // Direct video files
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(parsed.pathname)) {
    return { kind: "file", src: parsed.toString() };
  }

  return null;
}

/**
 * Checks whether a URL points to a PDF document.
 */
export function isPdfUrl(raw?: string | null): boolean {
  if (!hasText(raw)) return false;
  try {
    const parsed = new URL(raw.trim());
    return /\.pdf$/i.test(parsed.pathname);
  } catch {
    return /\.pdf(\?.*)?$/i.test(raw.trim());
  }
}

/**
 * Safely extracts an HTTPS embed URL from either a direct URL or a pasted
 * Google Maps <iframe> snippet.
 */
export function extractSafeMapEmbedUrl(raw?: string | null): string | null {
  if (!hasText(raw)) return null;
  const trimmed = raw.trim();

  let candidate = trimmed;
  if (trimmed.toLowerCase().includes("<iframe")) {
    const match = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
    if (!match?.[1]) return null;
    candidate = match[1].trim();
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

