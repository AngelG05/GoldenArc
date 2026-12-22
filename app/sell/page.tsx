import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { SellPropertyForm } from "@/components/forms/sell-property-form";
import { hasText } from "@/lib/constants";
import {
  buildSellPropertyMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;

  return {
    title: businessName
      ? `Sell Property | ${businessName}`
      : "Sell Your Property",
    description:
      "List your residential plot, kothi, builder floor, flat, commercial SCO, or land for sale.",
  };
}

export default async function SellPage() {
  const settings = await getSiteSettings();
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    buildSellPropertyMessage(settings?.business_name)
  );

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Property Owners
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Sell Your Property
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Share your property details below to connect with verified buyers and receive market-aligned valuation guidance.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              How It Works
            </h2>
            <ul className="space-y-4 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Share Basic Details
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    Submit your property type, location zone, area, and expected price.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Verification &amp; Valuation
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    Our advisory team reviews documentation and aligns pricing with recent comparable deals.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Qualified Buyer Visits
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    We coordinate site visits with serious, pre-screened buyers.
                  </p>
                </div>
              </li>
            </ul>

            {whatsappUrl ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <p className="text-sm font-semibold text-slate-900">
                  Prefer sharing details on WhatsApp?
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Send photos or documents directly to our team.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "mt-4 h-10 bg-emerald-700 px-4 text-white hover:bg-emerald-800"
                  )}
                >
                  <WhatsAppIcon className="size-4" />
                  Chat on WhatsApp
                </a>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-7">
            <SellPropertyForm />
          </div>
        </div>
      </div>
    </div>
  );
}

