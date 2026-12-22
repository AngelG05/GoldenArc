import Link from "next/link";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  MapPin,
  Maximize2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  POSSESSION_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  formatArea,
  formatPrice,
  hasText,
  isSafeUrl,
} from "@/lib/constants";
import type { Property } from "@/types/database";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const firstImage = Array.isArray(property.images)
    ? property.images.find((img) => isSafeUrl(img))
    : undefined;
  const priceText = formatPrice(property.price_inr, property.price_display);
  const areaText = formatArea(property.area_value, property.area_unit);
  const purposeLabel = PURPOSE_LABELS[property.purpose] ?? property.purpose;
  const propertyTypeLabel =
    PROPERTY_TYPE_LABELS[property.property_type] ?? property.property_type;
  const possessionLabel = property.possession_status
    ? POSSESSION_STATUS_LABELS[property.possession_status]
    : null;

  const hasBeds = typeof property.bedrooms === "number" && property.bedrooms > 0;
  const hasBaths = typeof property.bathrooms === "number" && property.bathrooms > 0;
  const hasSpecs = Boolean(areaText || hasBeds || hasBaths);
  const isSold = property.status === "sold";

  return (
    <Link
      href={`/properties/${property.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
    >
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {firstImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={firstImage}
            alt={property.title}
            loading="lazy"
            className={`size-full object-cover transition-transform duration-300 group-hover:scale-105 ${
              isSold ? "grayscale-[35%] opacity-85" : ""
            }`}
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-slate-100 to-emerald-50/70 text-slate-400">
            <Building2 className="size-10 stroke-[1.5]" />
          </div>
        )}

        {isSold ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/35">
            <span className="-rotate-6 rounded-lg border-2 border-white/90 bg-red-600/95 px-5 py-1.5 text-sm font-extrabold tracking-[0.2em] text-white uppercase shadow-lg">
              Sold
            </span>
          </div>
        ) : null}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {isSold ? (
            <Badge className="bg-red-600 text-white shadow-xs hover:bg-red-600">
              SOLD
            </Badge>
          ) : (
            <Badge className="bg-emerald-700 text-white shadow-xs hover:bg-emerald-700">
              {purposeLabel}
            </Badge>
          )}
          {possessionLabel && !isSold ? (
            <Badge
              variant="secondary"
              className="bg-white/95 text-slate-800 shadow-xs backdrop-blur-xs"
            >
              {possessionLabel}
            </Badge>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-emerald-700">
          <span className="uppercase tracking-wide">{propertyTypeLabel}</span>
          {hasText(property.approval_status) ? (
            <span className="truncate text-slate-500">
              {property.approval_status.trim()}
            </span>
          ) : null}
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug text-slate-900 group-hover:text-emerald-800">
          {property.title}
        </h3>

        <p className="mt-1.5 flex items-start gap-1.5 text-sm text-slate-600">
          <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          <span className="line-clamp-1">
            {property.location_zone}
            {hasText(property.address_detail)
              ? `, ${property.address_detail.trim()}`
              : ""}
          </span>
        </p>

        {hasSpecs ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
            {areaText ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <Maximize2 className="size-3.5 text-slate-400" />
                {areaText}
              </span>
            ) : null}
            {hasBeds ? (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="size-3.5 text-slate-400" />
                {property.bedrooms} Bed{property.bedrooms === 1 ? "" : "s"}
              </span>
            ) : null}
            {hasBaths ? (
              <span className="inline-flex items-center gap-1">
                <Bath className="size-3.5 text-slate-400" />
                {property.bathrooms} Bath{property.bathrooms === 1 ? "" : "s"}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          {priceText ? (
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {priceText}
            </span>
          ) : (
            <span className="text-sm font-medium text-slate-500">
              Price on request
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 transition-transform group-hover:translate-x-0.5">
            Details
            <ArrowRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

