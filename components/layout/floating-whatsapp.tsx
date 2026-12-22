import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

interface FloatingWhatsAppProps {
  whatsappNumber?: string | null;
  businessName?: string | null;
}

export function FloatingWhatsApp({
  whatsappNumber,
  businessName,
}: FloatingWhatsAppProps) {
  const href = buildWhatsAppUrl(
    whatsappNumber,
    buildGeneralInquiryMessage(businessName)
  );

  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-6 bottom-6 z-40 hidden items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition-all hover:bg-emerald-700 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 md:flex"
    >
      <WhatsAppIcon className="size-5" />
      <span>WhatsApp</span>
    </a>
  );
}

