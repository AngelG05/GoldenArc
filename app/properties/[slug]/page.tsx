import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CalendarClock,
  CheckCircle2,
  Compass,
  Landmark,
  MapPin,
  Maximize2,
  Phone,
  Route,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { ImageGallery } from "@/components/property/image-gallery";
import { MediaViewers } from "@/components/property/media-viewers";
import { SiteVisitForm } from "@/components/property/site-visit-form";
import { BrochureModal } from "@/components/property/brochure-modal";
import {
  POSSESSION_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  PURPOSE_LABELS,
  formatArea,
  formatPhoneHref,
  formatPrice,
  hasText,
  isSafeUrl,
} from "@/lib/constants";
import {
  buildPropertyInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { extractSafeMapEmbedUrl } from "@/lib/media";
import type { NearbyLandmark, Property } from "@/types/database";
import { cn } from "@/lib/utils";

async function getPropertyBySlug(slug: string): Promise<Property | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("slug", slug)
      .in("status", ["available", "sold"])
      .maybeSingle();

    if (error || !data) return null;
    return data as Property;
  } catch {
    return null;
  }
}

interface PropertyDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PropertyDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [property, settings] = await Promise.all([
    getPropertyBySlug(slug),
    getSiteSettings(),
  ]);

  if (!property) {
    return {
      title: "Property Not Found",
    };
  }

  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;
  const priceText = formatPrice(property.price_inr, property.price_display);
  const primaryImage = Array.isArray(property.images)
    ? property.images.find((url) => isSafeUrl(url))
    : undefined;

  const ogTitle = priceText
    ? `${property.title} — ${priceText}`
    : property.title;
  const descriptionParts = [
    priceText ? `Price: ${priceText}` : null,
    `Location: ${property.location_zone}`,
    hasText(property.description)
      ? property.description.trim().slice(0, 140)
      : null,
  ].filter(Boolean);
  const description = descriptionParts.join(" | ");

  return {
    title: businessName
      ? `${property.title} | ${businessName}`
      : property.title,
    description: description || undefined,
    openGraph: {
      title: ogTitle,
      description: description || undefined,
      type: "website",
      images: primaryImage ? [{ url: primaryImage, alt: property.title }] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const { slug } = await params;
  const [property, settings] = await Promise.all([
    getPropertyBySlug(slug),
    getSiteSettings(),
  ]);

  if (!property) {
    notFound();
  }

  const images = Array.isArray(property.images)
    ? property.images.filter((url): url is string => isSafeUrl(url))
    : [];
  const highlights = Array.isArray(property.highlights)
    ? property.highlights.filter((item) => hasText(item))
    : [];
  const landmarks: NearbyLandmark[] = Array.isArray(property.nearby_landmarks)
    ? property.nearby_landmarks.filter(
        (lm): lm is NearbyLandmark =>
          Boolean(lm) && hasText(lm.name)
      )
    : [];

  const priceText = formatPrice(property.price_inr, property.price_display);
  const areaText = formatArea(property.area_value, property.area_unit);
  const purposeLabel = PURPOSE_LABELS[property.purpose] ?? property.purpose;
  const propertyTypeLabel =
    PROPERTY_TYPE_LABELS[property.property_type] ?? property.property_type;
  const possessionLabel = property.possession_status
    ? POSSESSION_STATUS_LABELS[property.possession_status]
    : null;
  const isSold = property.status === "sold";

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    buildPropertyInquiryMessage(property.title, property.slug)
  );
  const phoneHref = formatPhoneHref(settings?.phone_number);
  const safeBrochureUrl = isSafeUrl(property.brochure_url)
    ? property.brochure_url.trim()
    : null;
  const safeMapUrl = extractSafeMapEmbedUrl(property.google_maps_embed_url);

  const specs = [
    { label: "Property Type", value: propertyTypeLabel, icon: Building2 },
    { label: "Purpose", value: purposeLabel, icon: Tag },
    areaText ? { label: "Area", value: areaText, icon: Maximize2 } : null,
    typeof property.bedrooms === "number" && property.bedrooms > 0
      ? { label: "Bedrooms", value: String(property.bedrooms), icon: BedDouble }
      : null,
    typeof property.bathrooms === "number" && property.bathrooms > 0
      ? { label: "Bathrooms", value: String(property.bathrooms), icon: Bath }
      : null,
    hasText(property.facing)
      ? { label: "Facing", value: property.facing.trim(), icon: Compass }
      : null,
    hasText(property.road_width)
      ? { label: "Road Width", value: property.road_width.trim(), icon: Route }
      : null,
    possessionLabel
      ? { label: "Possession", value: possessionLabel, icon: CalendarClock }
      : null,
    hasText(property.approval_status)
      ? {
          label: "Approval Status",
          value: property.approval_status.trim(),
          icon: ShieldCheck,
        }
      : null,
    hasText(property.rera_number)
      ? {
          label: "RERA Number",
          value: property.rera_number.trim(),
          icon: ShieldCheck,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Back link / Breadcrumb */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm">
          <Link
            href="/properties"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-emerald-700"
          >
            <ArrowLeft className="size-4" />
            Back to Properties
          </Link>
          <span className="text-xs text-slate-500">
            {property.location_zone} · {propertyTypeLabel}
          </span>
        </div>

        {/* Title Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {isSold ? (
                <Badge className="bg-red-600 text-white hover:bg-red-600">
                  SOLD
                </Badge>
              ) : (
                <Badge className="bg-emerald-700 text-white hover:bg-emerald-700">
                  {purposeLabel}
                </Badge>
              )}
              <Badge variant="outline" className="border-slate-300 text-slate-700">
                {propertyTypeLabel}
              </Badge>
              {possessionLabel ? (
                <Badge variant="secondary" className="text-slate-700">
                  {possessionLabel}
                </Badge>
              ) : null}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              {property.title}
            </h1>

            <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600 sm:text-base">
              <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-700" />
              <span>
                {property.location_zone}
                {hasText(property.address_detail)
                  ? `, ${property.address_detail.trim()}`
                  : ""}
              </span>
            </p>
          </div>

          <div className="shrink-0 md:text-right">
            {priceText ? (
              <>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Price
                </p>
                <p className="text-2xl font-bold tracking-tight text-emerald-800 sm:text-3xl">
                  {priceText}
                </p>
              </>
            ) : (
              <p className="text-lg font-semibold text-slate-600">
                Price on request
              </p>
            )}
          </div>
        </div>

        {/* Main 2-column layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-10">
          {/* Left Content Column */}
          <div className="space-y-10 lg:col-span-2">
            <ImageGallery
              images={images}
              title={property.title}
              purposeLabel={purposeLabel}
              possessionLabel={possessionLabel}
              isSold={isSold}
            />

            {/* Specs Grid */}
            <section className="space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Property Specifications
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {specs.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Icon className="size-3.5 text-emerald-700" />
                        <span>{spec.label}</span>
                      </div>
                      <p className="mt-1 break-words text-sm font-semibold text-slate-900">
                        {spec.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Description */}
            {hasText(property.description) ? (
              <section className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Overview
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {property.description.trim()}
                </p>
              </section>
            ) : null}

            {/* Highlights */}
            {highlights.length > 0 ? (
              <section className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Key Highlights
                </h2>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {highlights.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      <span>{item.trim()}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Video & Floor Plan */}
            <MediaViewers
              title={property.title}
              videoUrl={property.video_url}
              floorPlanUrl={property.floor_plan_url}
            />

            {/* Google Map & Nearby Landmarks */}
            {safeMapUrl || landmarks.length > 0 ? (
              <section className="space-y-4">
                <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
                  <MapPin className="size-5 text-emerald-700" />
                  Location &amp; Nearby Landmarks
                </h2>

                {safeMapUrl ? (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
                    <iframe
                      src={safeMapUrl}
                      title={`${property.title} location map`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                      className="h-[320px] w-full border-0 sm:h-[380px]"
                    />
                  </div>
                ) : null}

                {landmarks.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {landmarks.map((lm, idx) => (
                      <div
                        key={`${lm.name}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm"
                      >
                        <span className="flex items-center gap-2 font-medium text-slate-800">
                          <Landmark className="size-4 shrink-0 text-emerald-700" />
                          {lm.name.trim()}
                        </span>
                        {hasText(lm.distance) ? (
                          <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-slate-200">
                            {lm.distance.trim()}
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>

          {/* Right Sticky Inquiry Sidebar */}
          <aside className="lg:col-span-1">
            <div className="space-y-4 lg:sticky lg:top-24">
              {/* Quick Actions Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Interested in this property?
                </p>
                {priceText ? (
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {priceText}
                  </p>
                ) : null}

                <div className="mt-4 space-y-2.5">
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "default", size: "lg" }),
                        "h-11 w-full rounded-xl bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800"
                      )}
                    >
                      <WhatsAppIcon className="size-4" />
                      WhatsApp Inquiry
                    </a>
                  ) : null}

                  {phoneHref && hasText(settings?.phone_number) ? (
                    <a
                      href={phoneHref}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "h-11 w-full rounded-xl border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
                      )}
                    >
                      <Phone className="size-4 text-emerald-700" />
                      Call {settings.phone_number.trim()}
                    </a>
                  ) : null}

                  {safeBrochureUrl ? (
                    <BrochureModal
                      propertyId={property.id}
                      propertyTitle={property.title}
                      brochureUrl={safeBrochureUrl}
                    />
                  ) : null}
                </div>
              </div>

              {/* Inline 3-field Site Visit Form */}
              <SiteVisitForm
                propertyId={property.id}
                propertyTitle={property.title}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

