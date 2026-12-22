import type { Metadata } from "next";
import Link from "next/link";
import { Building2, RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";
import { buttonVariants } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/property-card";
import {
  PropertiesFilters,
  type PropertyFilterValues,
} from "@/components/properties/properties-filters";
import {
  LOCATION_ZONES,
  PROPERTY_TYPE_OPTIONS,
  PURPOSE_OPTIONS,
  hasText,
} from "@/lib/constants";
import type {
  LocationZone,
  Property,
  PropertyType,
  Purpose,
} from "@/types/database";
import { cn } from "@/lib/utils";

const VALID_PURPOSES = new Set<Purpose>(PURPOSE_OPTIONS.map((o) => o.value));
const VALID_LOCATIONS = new Set<LocationZone>(LOCATION_ZONES);
const VALID_TYPES = new Set<PropertyType>(PROPERTY_TYPE_OPTIONS.map((o) => o.value));
const VALID_SORTS = new Set(["newest", "price_asc", "price_desc"]);

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;

  return {
    title: businessName ? `Properties | ${businessName}` : "Properties",
    description:
      "Browse verified residential plots, kothis, builder floors, flats, commercial SCOs, and agricultural land across the Tricity.",
  };
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function parsePositiveNumber(raw: string): number | null {
  if (!raw.trim()) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.floor(num);
}

interface PropertiesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PropertiesPage({
  searchParams,
}: PropertiesPageProps) {
  const rawParams = await searchParams;

  const rawPurpose = getParam(rawParams, "purpose");
  const rawLocation = getParam(rawParams, "location");
  const rawType = getParam(rawParams, "type");
  const rawMinPrice = getParam(rawParams, "minPrice");
  const rawMaxPrice = getParam(rawParams, "maxPrice");
  const rawSort = getParam(rawParams, "sort");

  const purpose = VALID_PURPOSES.has(rawPurpose as Purpose)
    ? (rawPurpose as Purpose)
    : null;
  const location = VALID_LOCATIONS.has(rawLocation as LocationZone)
    ? (rawLocation as LocationZone)
    : null;
  const type = VALID_TYPES.has(rawType as PropertyType)
    ? (rawType as PropertyType)
    : null;
  const minPrice = parsePositiveNumber(rawMinPrice);
  const maxPrice = parsePositiveNumber(rawMaxPrice);
  const sort = VALID_SORTS.has(rawSort) ? rawSort : "newest";

  const initialFilters: PropertyFilterValues = {
    purpose: purpose ?? "all",
    location: location ?? "all",
    type: type ?? "all",
    minPrice: minPrice ? String(minPrice) : "",
    maxPrice: maxPrice ? String(maxPrice) : "",
    sort,
  };

  let properties: Property[] = [];

  try {
    const supabase = await createClient();
    let query = supabase
      .from("properties")
      .select("*")
      .in("status", ["available", "sold"]);

    if (purpose) query = query.eq("purpose", purpose);
    if (location) query = query.eq("location_zone", location);
    if (type) query = query.eq("property_type", type);
    if (minPrice !== null) query = query.gte("price_inr", minPrice);
    if (maxPrice !== null) query = query.lte("price_inr", maxPrice);

    if (sort === "price_asc") {
      query = query.order("price_inr", { ascending: true, nullsFirst: false });
    } else if (sort === "price_desc") {
      query = query.order("price_inr", { ascending: false, nullsFirst: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error } = await query;
    if (!error && data) {
      properties = data as Property[];
    }
  } catch {
    // Graceful empty state fallback.
  }

  const filterKey = JSON.stringify(initialFilters);
  const hasActiveFilters = Boolean(
    purpose || location || type || minPrice !== null || maxPrice !== null
  );

  return (
    <div className="min-h-[70vh] bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Property Catalog
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            {location ? `Properties in ${location}` : "Browse Properties"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
            Filter verified listings by purpose, neighborhood, property type, and budget.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PropertiesFilters
          key={filterKey}
          initialFilters={initialFilters}
          totalCount={properties.length}
        />

        {properties.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Building2 className="size-7" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              No matching properties found
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              {hasActiveFilters
                ? "Try widening your budget range or clearing a few filters to see more listings."
                : "There are currently no properties listed. Please check back soon."}
            </p>
            {hasActiveFilters ? (
              <Link
                href="/properties"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "mt-6 h-10 bg-emerald-700 px-5 text-white hover:bg-emerald-800"
                )}
              >
                <RotateCcw className="size-4" />
                Clear All Filters
              </Link>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

