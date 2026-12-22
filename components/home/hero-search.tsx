"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Building2, MapPin, Search, ShieldCheck, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LOCATION_ZONES,
  PROPERTY_TYPE_OPTIONS,
  PURPOSE_OPTIONS,
  hasText,
} from "@/lib/constants";

interface HeroSearchProps {
  businessName?: string | null;
  tagline?: string | null;
  reraNumber?: string | null;
}

const ALL_PURPOSE_ITEMS = [
  { value: "all", label: "Any Purpose" },
  ...PURPOSE_OPTIONS,
];

const ALL_LOCATION_ITEMS = [
  { value: "all", label: "All Locations" },
  ...LOCATION_ZONES.map((zone) => ({ value: zone, label: zone })),
];

const ALL_TYPE_ITEMS = [
  { value: "all", label: "All Property Types" },
  ...PROPERTY_TYPE_OPTIONS,
];

export function HeroSearch({
  businessName,
  tagline,
  reraNumber,
}: HeroSearchProps) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<string>("all");
  const [location, setLocation] = useState<string>("all");
  const [propertyType, setPropertyType] = useState<string>("all");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (purpose && purpose !== "all") params.set("purpose", purpose);
    if (location && location !== "all") params.set("location", location);
    if (propertyType && propertyType !== "all") params.set("type", propertyType);

    const query = params.toString();
    router.push(query ? `/properties?${query}` : "/properties");
  }

  const showName = hasText(businessName);
  const showTagline = hasText(tagline);
  const showRera = hasText(reraNumber);

  return (
    <section className="relative overflow-hidden border-b border-emerald-100 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white">
      {/* Subtle architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.28),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.5),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:40px_40px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          {showName || showRera ? (
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2.5">
              {showName ? (
                <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-950/40 px-3.5 py-1 text-xs font-semibold tracking-wide text-emerald-100">
                  {businessName.trim()}
                </span>
              ) : null}
              {showRera ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-emerald-50 backdrop-blur-xs">
                  <ShieldCheck className="size-3.5 text-emerald-300" />
                  RERA: {reraNumber.trim()}
                </span>
              ) : null}
            </div>
          ) : null}

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Find Verified Properties Across the Tricity
          </h1>

          {showTagline ? (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              {tagline.trim()}
            </p>
          ) : (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              Explore residential plots, kothis, builder floors, flats, commercial SCOs, and agricultural land.
            </p>
          )}
        </div>

        {/* Search Bar Card */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-9 max-w-5xl rounded-2xl border border-white/20 bg-white p-4 text-slate-900 shadow-2xl shadow-slate-950/30 sm:p-5"
          aria-label="Search properties"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {/* Purpose */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="hero-purpose"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                <Tag className="size-3.5 text-emerald-700" />
                Purpose
              </label>
              <Select
                items={ALL_PURPOSE_ITEMS}
                value={purpose}
                onValueChange={(value) => setPurpose(value ?? "all")}
              >
                <SelectTrigger
                  id="hero-purpose"
                  className="h-11 w-full rounded-xl border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 hover:border-emerald-500 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                >
                  <SelectValue placeholder="Any Purpose" />
                </SelectTrigger>
                <SelectContent className="bg-white text-slate-900">
                  {ALL_PURPOSE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="hero-location"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                <MapPin className="size-3.5 text-emerald-700" />
                Location
              </label>
              <Select
                items={ALL_LOCATION_ITEMS}
                value={location}
                onValueChange={(value) => setLocation(value ?? "all")}
              >
                <SelectTrigger
                  id="hero-location"
                  className="h-11 w-full rounded-xl border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 hover:border-emerald-500 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                >
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent className="bg-white text-slate-900">
                  {ALL_LOCATION_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Property Type */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="hero-property-type"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                <Building2 className="size-3.5 text-emerald-700" />
                Property Type
              </label>
              <Select
                items={ALL_TYPE_ITEMS}
                value={propertyType}
                onValueChange={(value) => setPropertyType(value ?? "all")}
              >
                <SelectTrigger
                  id="hero-property-type"
                  className="h-11 w-full rounded-xl border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 hover:border-emerald-500 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                >
                  <SelectValue placeholder="All Property Types" />
                </SelectTrigger>
                <SelectContent className="bg-white text-slate-900">
                  {ALL_TYPE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Submit */}
            <div className="flex flex-col justify-end">
              <Button
                type="submit"
                size="lg"
                className="h-11 w-full rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:ring-emerald-600/40"
              >
                <Search className="size-4" />
                Search Properties
              </Button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

