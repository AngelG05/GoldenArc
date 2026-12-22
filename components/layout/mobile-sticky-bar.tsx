import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { formatPhoneHref } from "@/lib/constants";
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

interface MobileStickyBarProps {
  phoneNumber?: string | null;
  whatsappNumber?: string | null;
  businessName?: string | null;
}

export function MobileStickyBar({
  phoneNumber,
  whatsappNumber,
  businessName,
}: MobileStickyBarProps) {
  const phoneHref = formatPhoneHref(phoneNumber);
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildGeneralInquiryMessage(businessName)
  );

  if (!phoneHref && !whatsappUrl) {
    return null;
  }

  const bothPresent = Boolean(phoneHref && whatsappUrl);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white shadow-[0_-4px_12px_rgba(15,23,42,0.08)] md:hidden pb-[env(safe-area-inset-bottom)]"
      role="region"
      aria-label="Quick contact actions"
    >
      <div className={bothPresent ? "grid grid-cols-2" : "grid grid-cols-1"}>
        {phoneHref ? (
          <a
            href={phoneHref}
            className="flex h-14 items-center justify-center gap-2 bg-slate-900 px-3 text-sm font-semibold text-white transition-colors active:bg-slate-800"
          >
            <Phone className="size-4 text-emerald-400" />
            <span>Call Now</span>
          </a>
        ) : null}

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-14 items-center justify-center gap-2 bg-emerald-700 px-3 text-sm font-semibold text-white transition-colors active:bg-emerald-800"
          >
            <WhatsAppIcon className="size-4" />
            <span>WhatsApp</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

