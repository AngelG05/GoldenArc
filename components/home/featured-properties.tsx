import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/property-card";
import type { Property } from "@/types/database";
import { cn } from "@/lib/utils";

interface FeaturedPropertiesProps {
  properties: Property[];
}

export function FeaturedProperties({ properties }: FeaturedPropertiesProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Curated Selection
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Featured Properties
          </h2>
        </div>

        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
        >
          View all properties
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {properties.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.slice(0, 6).map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <Building2 className="size-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            No featured properties right now
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">
            New verified listings are added regularly. Browse all available properties or reach out for custom requirements.
          </p>
          <Link
            href="/properties"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "mt-6 h-10 bg-emerald-700 px-5 text-white hover:bg-emerald-800"
            )}
          >
            Browse All Properties
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
    </section>
  );
}

