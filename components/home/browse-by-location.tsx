import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { LOCATION_ZONES } from "@/lib/constants";
import type { LocationZone } from "@/types/database";

interface BrowseByLocationProps {
  counts: Partial<Record<LocationZone, number>>;
}

export function BrowseByLocation({ counts }: BrowseByLocationProps) {
  return (
    <section className="border-y border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Explore Neighborhoods
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Browse by Location
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-4">
          {LOCATION_ZONES.map((zone) => {
            const count = counts[zone] ?? 0;
            return (
              <Link
                key={zone}
                href={`/properties?location=${encodeURIComponent(zone)}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                    <MapPin className="size-5" />
                  </div>
                  <ArrowUpRight className="size-4 text-slate-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700" />
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-emerald-800">
                    {zone}
                  </h3>
                  {count > 0 ? (
                    <p className="mt-0.5 text-xs font-medium text-emerald-700">
                      {count} {count === 1 ? "listing" : "listings"}
                    </p>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

