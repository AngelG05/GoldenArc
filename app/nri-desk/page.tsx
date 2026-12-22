import type { Metadata } from "next";
import { Globe2 } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { NriInquiryForm } from "@/components/forms/nri-inquiry-form";
import { hasText } from "@/lib/constants";
import { buildNriInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;

  return {
    title: businessName ? `NRI Desk | ${businessName}` : "NRI Desk",
    description:
      "Dedicated real estate advisory, remote verification, and transaction assistance for NRI buyers and investors.",
  };
}

export default async function NriDeskPage() {
  const settings = await getSiteSettings();
  const hasNriContent = hasText(settings?.nri_content);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    buildNriInquiryMessage(settings?.business_name)
  );

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Global Buyer Support
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            NRI Property Desk
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            End-to-end assistance for non-resident Indian buyers and investors across the Tricity.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {hasNriContent ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {settings!.nri_content!.trim()}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <Globe2 className="size-6" />
                </div>
                <h2 className="mt-3 text-base font-semibold text-slate-900">
                  Dedicated NRI Advisory
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  Use the inquiry form or WhatsApp to connect with our NRI Desk for remote property tours, documentation guidance, and investment options.
                </p>
              </div>
            )}

            {whatsappUrl ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Connect Directly on WhatsApp
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Ideal for quick questions across international time zones.
                  </p>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-10 bg-emerald-700 px-4 text-white hover:bg-emerald-800"
                  )}
                >
                  <WhatsAppIcon className="size-4" />
                  WhatsApp NRI Desk
                </a>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <NriInquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}

