import type { Metadata } from "next";
import { FileWarning } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { hasText } from "@/lib/constants";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;

  return {
    title: businessName ? `Disclaimer | ${businessName}` : "Disclaimer",
  };
}

export default async function DisclaimerPage() {
  const settings = await getSiteSettings();
  const content = hasText(settings?.disclaimer)
    ? settings.disclaimer.trim()
    : null;

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Legal
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Disclaimer
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {content ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-9">
            <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
              {content}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <FileWarning className="mx-auto size-10 text-emerald-700" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">
              Disclaimer not published yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Property specifications, pricing, and availability are subject to verification and change without prior notice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

