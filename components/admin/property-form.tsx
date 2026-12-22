"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { AiListingParser } from "@/components/admin/ai-listing-parser";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LOCATION_ZONES,
  POSSESSION_STATUS_LABELS,
  PROPERTY_TYPE_OPTIONS,
  PURPOSE_OPTIONS,
} from "@/lib/constants";
import type {
  AreaUnit,
  LocationZone,
  NearbyLandmark,
  PossessionStatus,
  Property,
  PropertyStatus,
  PropertyType,
  Purpose,
} from "@/types/database";
import type { ParsedListing } from "@/lib/ai/listing-parser-schema";

const AREA_UNIT_ITEMS: { value: AreaUnit; label: AreaUnit }[] = [
  { value: "Marla", label: "Marla" },
  { value: "Kanal", label: "Kanal" },
  { value: "Sq. Yards", label: "Sq. Yards" },
  { value: "Sq. Ft.", label: "Sq. Ft." },
  { value: "Acres", label: "Acres" },
];

const POSSESSION_ITEMS: { value: string; label: string }[] = [
  { value: "none", label: "Not specified" },
  ...(Object.entries(POSSESSION_STATUS_LABELS) as [PossessionStatus, string][]).map(
    ([value, label]) => ({ value, label })
  ),
];

const STATUS_ITEMS: { value: PropertyStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "hidden", label: "Hidden" },
];

const LOCATION_ITEMS = LOCATION_ZONES.map((z) => ({ value: z, label: z }));

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

interface PropertyFormProps {
  initialProperty?: Property;
}

export function PropertyForm({ initialProperty }: PropertyFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProperty);

  const [title, setTitle] = useState(initialProperty?.title ?? "");
  const [slug, setSlug] = useState(initialProperty?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initialProperty?.slug));

  const [purpose, setPurpose] = useState<Purpose>(
    initialProperty?.purpose ?? "buy"
  );
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialProperty?.property_type ?? "plot"
  );
  const [locationZone, setLocationZone] = useState<LocationZone>(
    initialProperty?.location_zone ?? "Mohali"
  );
  const [addressDetail, setAddressDetail] = useState(
    initialProperty?.address_detail ?? ""
  );

  const [priceInr, setPriceInr] = useState(
    initialProperty?.price_inr ? String(initialProperty.price_inr) : ""
  );
  const [priceDisplay, setPriceDisplay] = useState(
    initialProperty?.price_display ?? ""
  );
  const [areaValue, setAreaValue] = useState(
    initialProperty?.area_value ? String(initialProperty.area_value) : ""
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(
    initialProperty?.area_unit ?? "Marla"
  );

  const [bedrooms, setBedrooms] = useState(
    initialProperty?.bedrooms ? String(initialProperty.bedrooms) : ""
  );
  const [bathrooms, setBathrooms] = useState(
    initialProperty?.bathrooms ? String(initialProperty.bathrooms) : ""
  );
  const [facing, setFacing] = useState(initialProperty?.facing ?? "");
  const [roadWidth, setRoadWidth] = useState(initialProperty?.road_width ?? "");
  const [possessionStatus, setPossessionStatus] = useState<string>(
    initialProperty?.possession_status ?? "none"
  );
  const [approvalStatus, setApprovalStatus] = useState(
    initialProperty?.approval_status ?? ""
  );
  const [reraNumber, setReraNumber] = useState(
    initialProperty?.rera_number ?? ""
  );

  const [description, setDescription] = useState(
    initialProperty?.description ?? ""
  );
  const [highlightsText, setHighlightsText] = useState(
    Array.isArray(initialProperty?.highlights)
      ? initialProperty.highlights.join("\n")
      : ""
  );
  const [landmarks, setLandmarks] = useState<NearbyLandmark[]>(
    Array.isArray(initialProperty?.nearby_landmarks)
      ? initialProperty.nearby_landmarks
      : []
  );

  const [images, setImages] = useState<string[]>(
    Array.isArray(initialProperty?.images) ? initialProperty.images : []
  );
  const [videoUrl, setVideoUrl] = useState(initialProperty?.video_url ?? "");
  const [floorPlanUrl, setFloorPlanUrl] = useState(
    initialProperty?.floor_plan_url ?? ""
  );
  const [brochureUrl, setBrochureUrl] = useState(
    initialProperty?.brochure_url ?? ""
  );
  const [googleMapsEmbedUrl, setGoogleMapsEmbedUrl] = useState(
    initialProperty?.google_maps_embed_url ?? ""
  );

  const [isFeatured, setIsFeatured] = useState(
    initialProperty?.is_featured ?? false
  );
  const [status, setStatus] = useState<PropertyStatus>(
    initialProperty?.status ?? "available"
  );

  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const [uploadingFloorPlan, setUploadingFloorPlan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  }

  function handleAiParsed(data: ParsedListing) {
    if (data.title) handleTitleChange(data.title);
    if (data.purpose) setPurpose(data.purpose);
    if (data.property_type) setPropertyType(data.property_type);
    if (data.location_zone) setLocationZone(data.location_zone);
    if (data.address_detail) setAddressDetail(data.address_detail);
    if (data.price_inr !== null) setPriceInr(String(data.price_inr));
    if (data.price_display) setPriceDisplay(data.price_display);
    if (data.area_value !== null) setAreaValue(String(data.area_value));
    if (data.area_unit) setAreaUnit(data.area_unit);
    if (data.bedrooms !== null) setBedrooms(String(data.bedrooms));
    if (data.bathrooms !== null) setBathrooms(String(data.bathrooms));
    if (data.facing) setFacing(data.facing);
    if (data.road_width) setRoadWidth(data.road_width);
    if (data.possession_status) setPossessionStatus(data.possession_status);
    if (data.approval_status) setApprovalStatus(data.approval_status);
    if (data.rera_number) setReraNumber(data.rera_number);
    if (data.description) setDescription(data.description);
    if (data.highlights.length > 0) setHighlightsText(data.highlights.join("\n"));
    if (data.nearby_landmarks.length > 0) setLandmarks(data.nearby_landmarks);
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setError(null);
    setUploadingImages(true);

    try {
      const supabase = createClient();
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.3,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
          fileType: "image/webp",
        });

        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.webp`;
        const filePath = `${slug || "listing"}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(filePath, compressed, {
            contentType: "image/webp",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: urlData } = supabase.storage
          .from("property-images")
          .getPublicUrl(filePath);

        uploadedUrls.push(urlData.publicUrl);
      }

      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to upload images.";
      setError(`Image upload error: ${msg}`);
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  async function handleDocUpload(
    e: ChangeEvent<HTMLInputElement>,
    kind: "brochure" | "floor_plan"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    if (kind === "brochure") setUploadingBrochure(true);
    else setUploadingFloorPlan(true);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
      const filePath = `${slug || "listing"}/${kind}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("property-docs")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: urlData } = supabase.storage
        .from("property-docs")
        .getPublicUrl(filePath);

      if (kind === "brochure") setBrochureUrl(urlData.publicUrl);
      else setFloorPlanUrl(urlData.publicUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setError(`Document upload error: ${msg}`);
    } finally {
      if (kind === "brochure") setUploadingBrochure(false);
      else setUploadingFloorPlan(false);
      e.target.value = "";
    }
  }

  function addLandmark() {
    setLandmarks((prev) => [...prev, { name: "", distance: "" }]);
  }

  function updateLandmark(
    index: number,
    key: keyof NearbyLandmark,
    value: string
  ) {
    setLandmarks((prev) =>
      prev.map((lm, i) => (i === index ? { ...lm, [key]: value } : lm))
    );
  }

  function removeLandmark(index: number) {
    setLandmarks((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    const cleanSlug = slugify(slug || cleanTitle);

    if (!cleanTitle) {
      setError("Property title is required.");
      return;
    }
    if (!cleanSlug) {
      setError("Valid URL slug is required.");
      return;
    }

    const toNull = (v: string) => (v.trim().length > 0 ? v.trim() : null);
    const toIntOrNull = (v: string) => {
      if (!v.trim()) return null;
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
    };
    const toNumberOrNull = (v: string) => {
      if (!v.trim()) return null;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : null;
    };

    const highlights = highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const cleanLandmarks = landmarks
      .map((lm) => ({
        name: lm.name.trim(),
        distance: lm.distance.trim(),
      }))
      .filter((lm) => lm.name.length > 0);

    const payload = {
      title: cleanTitle,
      slug: cleanSlug,
      purpose,
      property_type: propertyType,
      location_zone: locationZone,
      address_detail: toNull(addressDetail),
      price_inr: toIntOrNull(priceInr),
      price_display: toNull(priceDisplay),
      area_value: toNumberOrNull(areaValue),
      area_unit: toNumberOrNull(areaValue) ? areaUnit : null,
      bedrooms: toIntOrNull(bedrooms),
      bathrooms: toIntOrNull(bathrooms),
      facing: toNull(facing),
      road_width: toNull(roadWidth),
      possession_status:
        possessionStatus !== "none"
          ? (possessionStatus as PossessionStatus)
          : null,
      approval_status: toNull(approvalStatus),
      rera_number: toNull(reraNumber),
      description: toNull(description),
      highlights,
      images,
      video_url: toNull(videoUrl),
      floor_plan_url: toNull(floorPlanUrl),
      brochure_url: toNull(brochureUrl),
      google_maps_embed_url: toNull(googleMapsEmbedUrl),
      nearby_landmarks: cleanLandmarks,
      is_featured: isFeatured,
      status,
    };

    setSaving(true);
    try {
      const supabase = createClient();

      if (isEditing && initialProperty) {
        const { error: updateError } = await supabase
          .from("properties")
          .update(payload)
          .eq("id", initialProperty.id);

        if (updateError) {
          setError(`Save failed: ${updateError.message}`);
          return;
        }
      } else {
        const { error: insertError } = await supabase
          .from("properties")
          .insert(payload);

        if (insertError) {
          setError(`Create failed: ${insertError.message}`);
          return;
        }
      }

      router.push("/admin/properties");
      router.refresh();
    } catch {
      setError("Unable to save property. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="size-4" />
          Back to Properties
        </Link>
      </div>

      {!isEditing ? <AiListingParser onParsed={handleAiParsed} /> : null}

      {/* Basic Info */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">Basic Details</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="p-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Property Title *
            </label>
            <Input
              id="p-title"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. 10 Marla Corner Kothi in Sector 82, Mohali"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="p-slug"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              URL Slug *
            </label>
            <div className="flex gap-2">
              <Input
                id="p-slug"
                required
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="10-marla-corner-kothi-sector-82-mohali"
                className="h-10 rounded-xl border-slate-300 bg-white font-mono text-sm"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSlugEdited(false);
                  setSlug(slugify(title));
                }}
                title="Regenerate slug from title"
                className="h-10 shrink-0 rounded-xl border-slate-300"
              >
                <RefreshCw className="size-4" />
              </Button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Purpose
            </label>
            <Select
              items={PURPOSE_OPTIONS}
              value={purpose}
              onValueChange={(v) => setPurpose((v as Purpose) ?? "buy")}
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {PURPOSE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Property Type
            </label>
            <Select
              items={PROPERTY_TYPE_OPTIONS}
              value={propertyType}
              onValueChange={(v) =>
                setPropertyType((v as PropertyType) ?? "plot")
              }
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {PROPERTY_TYPE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Location Zone
            </label>
            <Select
              items={LOCATION_ITEMS}
              value={locationZone}
              onValueChange={(v) =>
                setLocationZone((v as LocationZone) ?? "Mohali")
              }
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {LOCATION_ITEMS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="p-address"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Address / Sector Detail
            </label>
            <Input
              id="p-address"
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="e.g. Sector 82 Alpha"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>
        </div>
      </section>

      {/* Price & Specs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Pricing &amp; Specifications
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="p-price-inr"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Price (Numeric INR for Filtering)
            </label>
            <Input
              id="p-price-inr"
              type="number"
              min={0}
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              placeholder="e.g. 25000000"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-price-display"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Price Display Text (Optional)
            </label>
            <Input
              id="p-price-display"
              value={priceDisplay}
              onChange={(e) => setPriceDisplay(e.target.value)}
              placeholder="e.g. ₹2.50 Cr"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Possession Status
            </label>
            <Select
              items={POSSESSION_ITEMS}
              value={possessionStatus}
              onValueChange={(v) => setPossessionStatus(v ?? "none")}
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {POSSESSION_ITEMS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="p-area-val"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Area Value
            </label>
            <Input
              id="p-area-val"
              type="number"
              step="any"
              min={0}
              value={areaValue}
              onChange={(e) => setAreaValue(e.target.value)}
              placeholder="e.g. 250"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Area Unit
            </label>
            <Select
              items={AREA_UNIT_ITEMS}
              value={areaUnit}
              onValueChange={(v) => setAreaUnit((v as AreaUnit) ?? "Marla")}
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {AREA_UNIT_ITEMS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="p-facing"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Facing
            </label>
            <Input
              id="p-facing"
              value={facing}
              onChange={(e) => setFacing(e.target.value)}
              placeholder="e.g. North-East"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-beds"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Bedrooms
            </label>
            <Input
              id="p-beds"
              type="number"
              min={0}
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-baths"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Bathrooms
            </label>
            <Input
              id="p-baths"
              type="number"
              min={0}
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-road"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Road Width
            </label>
            <Input
              id="p-road"
              value={roadWidth}
              onChange={(e) => setRoadWidth(e.target.value)}
              placeholder="e.g. 40 ft."
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-approval"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Approval Status
            </label>
            <Input
              id="p-approval"
              value={approvalStatus}
              onChange={(e) => setApprovalStatus(e.target.value)}
              placeholder="e.g. GMADA Approved"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-rera"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Property RERA Number
            </label>
            <Input
              id="p-rera"
              value={reraNumber}
              onChange={(e) => setReraNumber(e.target.value)}
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>
        </div>
      </section>

      {/* Description, Highlights, Landmarks */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Description &amp; Highlights
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="p-desc"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Overview / Description
            </label>
            <Textarea
              id="p-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="p-highlights"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Key Highlights (one per line)
            </label>
            <Textarea
              id="p-highlights"
              rows={4}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={"Corner Plot\nPark Facing\nGated Society"}
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Nearby Landmarks
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLandmark}
                className="h-8 border-slate-300"
              >
                <Plus className="size-3.5" />
                Add Landmark
              </Button>
            </div>
            {landmarks.length > 0 ? (
              <div className="space-y-2">
                {landmarks.map((lm, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      value={lm.name}
                      onChange={(e) =>
                        updateLandmark(idx, "name", e.target.value)
                      }
                      placeholder="Landmark name (e.g. Airport)"
                      className="h-9 rounded-lg border-slate-300 bg-white text-sm"
                    />
                    <Input
                      value={lm.distance}
                      onChange={(e) =>
                        updateLandmark(idx, "distance", e.target.value)
                      }
                      placeholder="Distance (e.g. 10 min)"
                      className="h-9 w-40 shrink-0 rounded-lg border-slate-300 bg-white text-sm"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeLandmark(idx)}
                      aria-label="Remove landmark"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No nearby landmarks added.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Media & Documents */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Photos, Video, Floor Plan &amp; Brochure
        </h2>

        <div className="mt-4 space-y-5">
          {/* Images */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Property Images (Auto-compressed WebP ≤ 0.3MB, 1600px)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
                {uploadingImages ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
                <span>
                  {uploadingImages ? "Compressing & Uploading..." : "Upload Photos"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploadingImages}
                  className="hidden"
                />
              </label>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Property ${idx + 1}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    {idx === 0 ? (
                      <span className="absolute top-2 left-2 rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        Primary
                      </span>
                    ) : null}
                    <div className="flex items-center justify-between border-t border-slate-200 bg-white px-2 py-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          aria-label="Move image left"
                          className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ChevronLeft className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          aria-label="Move image right"
                          className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ChevronRight className="size-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove image"
                        className="rounded p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No photos uploaded yet.</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Brochure PDF */}
            <div>
              <label
                htmlFor="p-brochure"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Brochure PDF (property-docs)
              </label>
              <div className="flex gap-2">
                <Input
                  id="p-brochure"
                  value={brochureUrl}
                  onChange={(e) => setBrochureUrl(e.target.value)}
                  placeholder="https://...pdf"
                  className="h-10 rounded-xl border-slate-300 bg-white text-sm"
                />
                <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:bg-emerald-50">
                  {uploadingBrochure ? (
                    <Loader2 className="size-4 animate-spin text-emerald-700" />
                  ) : (
                    <FileText className="size-4 text-emerald-700" />
                  )}
                  <span>Upload PDF</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => handleDocUpload(e, "brochure")}
                    disabled={uploadingBrochure}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Floor Plan */}
            <div>
              <label
                htmlFor="p-floorplan"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Floor Plan (Image or PDF)
              </label>
              <div className="flex gap-2">
                <Input
                  id="p-floorplan"
                  value={floorPlanUrl}
                  onChange={(e) => setFloorPlanUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-10 rounded-xl border-slate-300 bg-white text-sm"
                />
                <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:bg-emerald-50">
                  {uploadingFloorPlan ? (
                    <Loader2 className="size-4 animate-spin text-emerald-700" />
                  ) : (
                    <FileText className="size-4 text-emerald-700" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => handleDocUpload(e, "floor_plan")}
                    disabled={uploadingFloorPlan}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label
                htmlFor="p-video"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Video URL (YouTube, Vimeo, or MP4)
              </label>
              <Input
                id="p-video"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-10 rounded-xl border-slate-300 bg-white text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="p-map"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Google Maps Embed URL
              </label>
              <Input
                id="p-map"
                value={googleMapsEmbedUrl}
                onChange={(e) => setGoogleMapsEmbedUrl(e.target.value)}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="h-10 rounded-xl border-slate-300 bg-white text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visibility & Publishing */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Visibility &amp; Status
        </h2>
        <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Listing Status
            </label>
            <Select
              items={STATUS_ITEMS}
              value={status}
              onValueChange={(v) =>
                setStatus((v as PropertyStatus) ?? "available")
              }
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {STATUS_ITEMS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:mt-5">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="size-4 accent-emerald-700"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Featured Property
              </p>
              <p className="text-xs text-slate-500">
                Show in the Home page Featured Properties grid
              </p>
            </div>
          </label>
        </div>
      </section>

      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/properties")}
          className="h-11 rounded-xl border-slate-300 px-5"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            saving || uploadingImages || uploadingBrochure || uploadingFloorPlan
          }
          className="h-11 rounded-xl bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {saving
            ? "Saving..."
            : isEditing
            ? "Update Property"
            : "Create Property"}
        </Button>
      </div>
    </form>
  );
}

