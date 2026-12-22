import Link from "next/link";
import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import {
  LOCATION_ZONES,
  NAV_LINKS,
  formatPhoneHref,
  hasText,
  isSafeUrl,
} from "@/lib/constants";
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/database";

interface FooterProps {
  settings: SiteSettings | null;
}

export function Footer({ settings }: FooterProps) {
  const businessName = settings?.business_name;
  const tagline = settings?.tagline;
  const logoUrl = settings?.logo_url;
  const reraNumber = settings?.rera_number;
  const officeAddress = settings?.office_address;
  const officeHours = settings?.office_hours;
  const phoneNumber = settings?.phone_number;
  const whatsappNumber = settings?.whatsapp_number;

  const showLogo = isSafeUrl(logoUrl);
  const showName = hasText(businessName);
  const phoneHref = formatPhoneHref(phoneNumber);
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildGeneralInquiryMessage(businessName)
  );
  const hasContactInfo =
    hasText(officeAddress) ||
    hasText(officeHours) ||
    Boolean(phoneHref && hasText(phoneNumber)) ||
    Boolean(whatsappUrl && hasText(whatsappNumber));

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div
          className={`grid grid-cols-1 gap-10 sm:grid-cols-2 ${
            hasContactInfo ? "lg:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {/* Brand Column */}
          <div className="space-y-4">
            {showLogo || showName ? (
              <Link href="/" className="inline-flex items-center gap-2.5">
                {showLogo ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={logoUrl.trim()}
                    alt={showName ? businessName.trim() : "Logo"}
                    className="h-9 w-auto max-w-[150px] rounded bg-white/95 object-contain p-1"
                  />
                ) : null}
                {showName ? (
                  <span className="text-lg font-bold tracking-tight text-white">
                    {businessName.trim()}
                  </span>
                ) : null}
              </Link>
            ) : null}

            {hasText(tagline) ? (
              <p className="max-w-xs text-sm leading-relaxed text-slate-400">
                {tagline.trim()}
              </p>
            ) : null}

            {hasText(reraNumber) ? (
              <div className="inline-flex items-start gap-2 rounded-lg border border-emerald-700/40 bg-emerald-950/50 px-3 py-2 text-xs text-emerald-200">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="block font-semibold uppercase tracking-wide text-emerald-300">
                    RERA Registered
                  </span>
                  <span className="break-all text-emerald-100">
                    {reraNumber.trim()}
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Locations
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-1">
              {LOCATION_ZONES.map((zone) => (
                <li key={zone}>
                  <Link
                    href={`/properties?location=${encodeURIComponent(zone)}`}
                    className="text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    {zone}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column (omitted entirely if all fields are blank) */}
          {hasContactInfo ? (
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Contact
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {hasText(officeAddress) ? (
                  <li className="flex items-start gap-2.5 text-slate-400">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    <span className="leading-relaxed">{officeAddress.trim()}</span>
                  </li>
                ) : null}

                {hasText(officeHours) ? (
                  <li className="flex items-start gap-2.5 text-slate-400">
                    <Clock className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    <span>{officeHours.trim()}</span>
                  </li>
                ) : null}

                {phoneHref && hasText(phoneNumber) ? (
                  <li className="flex items-center gap-2.5">
                    <Phone className="size-4 shrink-0 text-emerald-400" />
                    <a
                      href={phoneHref}
                      className="text-slate-300 transition-colors hover:text-emerald-400"
                    >
                      {phoneNumber.trim()}
                    </a>
                  </li>
                ) : null}

                {whatsappUrl && hasText(whatsappNumber) ? (
                  <li className="flex items-center gap-2.5">
                    <WhatsAppIcon className="size-4 shrink-0 text-emerald-400" />
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-300 transition-colors hover:text-emerald-400"
                    >
                      {whatsappNumber.trim()}
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {currentYear}
            {showName ? ` ${businessName.trim()}. All rights reserved.` : ""}
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-emerald-400"
            >
              Privacy Policy
            </Link>
            <Link
              href="/disclaimer"
              className="transition-colors hover:text-emerald-400"
            >
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

