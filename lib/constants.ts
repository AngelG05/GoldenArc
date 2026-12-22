import type {
  LocationZone,
  PossessionStatus,
  PropertyType,
  Purpose,
} from "@/types/database";

export const PURPOSE_OPTIONS: { value: Purpose; label: string }[] = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "investment", label: "Investment" },
];

export const PURPOSE_LABELS: Record<Purpose, string> = {
  buy: "For Sale",
  rent: "For Rent",
  investment: "Investment",
};

export const PROPERTY_TYPE_OPTIONS: { value: PropertyType; label: string }[] = [
  { value: "plot", label: "Plot" },
  { value: "kothi", label: "Kothi" },
  { value: "builder_floor", label: "Builder Floor" },
  { value: "flat", label: "Flat" },
  { value: "commercial_sco", label: "Commercial / SCO" },
  { value: "agricultural_land", label: "Agricultural Land" },
];

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  plot: "Plot",
  kothi: "Kothi",
  builder_floor: "Builder Floor",
  flat: "Flat",
  commercial_sco: "Commercial / SCO",
  agricultural_land: "Agricultural Land",
};

export const LOCATION_ZONES: LocationZone[] = [
  "Mohali",
  "Aerocity",
  "IT City",
  "New Chandigarh",
  "Zirakpur",
  "Kharar",
  "Panchkula",
  "Chandigarh",
];

export const POSSESSION_STATUS_LABELS: Record<PossessionStatus, string> = {
  ready_to_move: "Ready to Move",
  under_construction: "Under Construction",
  new_launch: "New Launch",
};

export function hasText(value?: string | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function formatPhoneHref(phone?: string | null): string | null {
  if (!hasText(phone)) return null;
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.length > 0 ? `tel:${cleaned}` : null;
}

export function formatPrice(
  priceInr?: number | null,
  priceDisplay?: string | null
): string | null {
  if (hasText(priceDisplay)) {
    return priceDisplay.trim();
  }
  if (typeof priceInr !== "number" || !Number.isFinite(priceInr) || priceInr <= 0) {
    return null;
  }
  if (priceInr >= 10_000_000) {
    const cr = priceInr / 10_000_000;
    const formatted = Number.isInteger(cr) ? cr.toString() : cr.toFixed(2).replace(/\.?0+$/, "");
    return `₹${formatted} Cr`;
  }
  if (priceInr >= 100_000) {
    const lakh = priceInr / 100_000;
    const formatted = Number.isInteger(lakh)
      ? lakh.toString()
      : lakh.toFixed(2).replace(/\.?0+$/, "");
    return `₹${formatted} Lakh`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(priceInr);
}

export function formatArea(
  areaValue?: number | null,
  areaUnit?: string | null
): string | null {
  if (
    typeof areaValue !== "number" ||
    !Number.isFinite(areaValue) ||
    areaValue <= 0 ||
    !hasText(areaUnit)
  ) {
    return null;
  }
  return `${areaValue.toLocaleString("en-IN")} ${areaUnit.trim()}`;
}

export function isSafeUrl(url?: string | null): url is string {
  if (!hasText(url)) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Properties" },
  { href: "/nri-desk", label: "NRI Desk" },
  { href: "/sell", label: "Sell Property" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

