import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { buttonVariants } from "@/components/ui/button";
import { hasText } from "@/lib/constants";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;

  return {
    title: businessName ? `About | ${businessName}` : "About Us",
    description: hasText(settings?.tagline)
      ? settings.tagline.trim()
      : undefined,
  };
}

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;
  const tagline = hasText(settings?.tagline) ? settings.tagline.trim() : null;
  const rera = hasText(settings?.rera_number)
    ? settings.rera_number.trim()
    : null;
  const aboutContent = hasText(settings?.about_content)
    ? settings.about_content.trim()
    : null;

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Who We Are
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            {businessName ? `About ${businessName}` : "About Us"}
          </h1>
          {tagline ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              {tagline}
            </p>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {rera ? (
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="size-4 text-emerald-700" />
            RERA Registered: {rera}
          </div>
        ) : null}

        {aboutContent ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-9">
            <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
              {aboutContent}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Building2 className="size-6" />
            </div>
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Company profile coming soon
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Browse available properties or get in touch with our team directly.
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/properties"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-10 bg-emerald-700 px-5 text-white hover:bg-emerald-800"
            )}
          >
            Browse Properties
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/contact"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 border-slate-300 px-5 text-slate-800 hover:bg-slate-50"
            )}
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

