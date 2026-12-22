import type { Metadata } from "next";
import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { CallbackForm } from "@/components/forms/callback-form";
import { formatPhoneHref, hasText } from "@/lib/constants";
import { extractSafeMapEmbedUrl } from "@/lib/media";
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;

  return {
    title: businessName ? `Contact | ${businessName}` : "Contact Us",
    description:
      "Reach our office, view hours and location map, or request a callback.",
  };
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const address = hasText(settings?.office_address)
    ? settings.office_address.trim()
    : null;
  const hours = hasText(settings?.office_hours)
    ? settings.office_hours.trim()
    : null;
  const phone = hasText(settings?.phone_number)
    ? settings.phone_number.trim()
    : null;
  const phoneHref = formatPhoneHref(phone);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsapp_number,
    buildGeneralInquiryMessage(settings?.business_name)
  );
  const rera = hasText(settings?.rera_number)
    ? settings.rera_number.trim()
    : null;
  const mapUrl = extractSafeMapEmbedUrl(settings?.office_map_embed_url);

  const hasOfficeDetails = Boolean(
    address || hours || (phone && phoneHref) || whatsappUrl || rera
  );

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
            Get in Touch
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Contact Us
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Visit our office, call us directly, or request a callback at a time that suits you.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Office details + Map */}
          <div className="space-y-6 lg:col-span-7">
            {hasOfficeDetails ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {address ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:col-span-2">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <MapPin className="size-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Office Address
                        </p>
                        <p className="mt-1 text-sm leading-relaxed font-medium text-slate-900">
                          {address}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {hours ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Clock className="size-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Office Hours
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-900">
                          {hours}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {rera ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <ShieldCheck className="size-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          RERA Registration
                        </p>
                        <p className="mt-1 break-all text-sm font-medium text-slate-900">
                          {rera}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {phone && phoneHref ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Phone
                    </p>
                    <a
                      href={phoneHref}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "mt-3 h-10 w-full justify-start border-slate-300 text-slate-900 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
                      )}
                    >
                      <Phone className="size-4 text-emerald-700" />
                      {phone}
                    </a>
                  </div>
                ) : null}

                {whatsappUrl ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      WhatsApp
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "default", size: "lg" }),
                        "mt-3 h-10 w-full justify-start bg-emerald-700 text-white hover:bg-emerald-800"
                      )}
                    >
                      <WhatsAppIcon className="size-4" />
                      Chat on WhatsApp
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}

            {mapUrl ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
                <iframe
                  src={mapUrl}
                  title="Office location map"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-[340px] w-full border-0 sm:h-[400px]"
                />
              </div>
            ) : null}
          </div>

          {/* Right: Callback Form */}
          <div className="lg:col-span-5">
            <CallbackForm />
          </div>
        </div>
      </div>
    </div>
  );
}

