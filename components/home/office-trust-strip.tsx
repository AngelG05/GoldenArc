import { Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { formatPhoneHref, hasText } from "@/lib/constants";
import type { SiteSettings } from "@/types/database";

interface OfficeTrustStripProps {
  settings: SiteSettings | null;
}

export function OfficeTrustStrip({ settings }: OfficeTrustStripProps) {
  const rera = hasText(settings?.rera_number)
    ? settings.rera_number.trim()
    : null;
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

  const items = [
    rera
      ? {
          id: "rera",
          label: "RERA Registered",
          value: rera,
          icon: ShieldCheck,
          href: null as string | null,
        }
      : null,
    address
      ? {
          id: "address",
          label: "Visit Our Office",
          value: address,
          icon: MapPin,
          href: null as string | null,
        }
      : null,
    hours
      ? {
          id: "hours",
          label: "Office Hours",
          value: hours,
          icon: Clock,
          href: null as string | null,
        }
      : null,
    phone && phoneHref
      ? {
          id: "phone",
          label: "Direct Helpline",
          value: phone,
          icon: Phone,
          href: phoneHref,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  if (items.length === 0) {
    return null;
  }

  const gridColsClass =
    items.length === 1
      ? "sm:grid-cols-1"
      : items.length === 2
      ? "sm:grid-cols-2"
      : items.length === 3
      ? "sm:grid-cols-3"
      : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section
      aria-label="Office information and trust credentials"
      className="border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:gap-6 sm:p-6 ${gridColsClass}`}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-0.5 block break-words text-sm font-semibold text-slate-900 hover:text-emerald-700"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-0.5 break-words text-sm font-medium text-slate-800">
                      {item.value}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

