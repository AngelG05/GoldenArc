import Link from "next/link";
import { ArrowRight, Globe2, Home } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import {
  buildNriInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface ActionBannersProps {
  whatsappNumber?: string | null;
  businessName?: string | null;
}

export function ActionBanners({
  whatsappNumber,
  businessName,
}: ActionBannersProps) {
  const nriWhatsAppUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildNriInquiryMessage(businessName)
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* NRI Desk Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-7 text-white shadow-sm sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 size-48 rounded-full bg-emerald-500/15 blur-2xl"
          />
          <div className="relative flex h-full flex-col">
            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Globe2 className="size-6" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Dedicated Global Support
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              NRI Property Desk
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-300">
              Remote property verification, guided video tours, documentation coordination, and end-to-end transaction support for overseas buyers and investors.
            </p>

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
              <Link
                href="/nri-desk"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-10 bg-emerald-600 px-5 text-white hover:bg-emerald-500"
                )}
              >
                Explore NRI Desk
                <ArrowRight className="size-4" />
              </Link>

              {nriWhatsAppUrl ? (
                <a
                  href={nriWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 border-slate-600 bg-transparent px-4 text-white hover:border-emerald-400 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <WhatsAppIcon className="size-4 text-emerald-400" />
                  WhatsApp NRI Desk
                </a>
              ) : null}
            </div>
          </div>
        </div>

        {/* Sell Property Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-slate-50 p-7 text-slate-900 shadow-sm sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 size-48 rounded-full bg-emerald-200/40 blur-2xl"
          />
          <div className="relative flex h-full flex-col">
            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Home className="size-6" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-emerald-700">
              For Property Owners
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              Sell Your Property
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-600">
              Share your plot, kothi, flat, commercial SCO, or land details to connect with qualified buyers and get market-aligned pricing guidance.
            </p>

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
              <Link
                href="/sell"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-10 bg-slate-900 px-5 text-white hover:bg-slate-800"
                )}
              >
                List Your Property
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

