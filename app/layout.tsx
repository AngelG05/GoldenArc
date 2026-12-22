import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { getSiteSettings } from "@/lib/site-settings";
import { formatPhoneHref, hasText } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import "./globals.css";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const businessName = hasText(settings?.business_name)
    ? settings.business_name.trim()
    : null;
  const tagline = hasText(settings?.tagline) ? settings.tagline.trim() : null;

  return {
    title: businessName
      ? tagline
        ? `${businessName} | ${tagline}`
        : businessName
      : "Real Estate",
    description: tagline ?? undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const hasMobileBar = Boolean(
    formatPhoneHref(settings?.phone_number) ||
      buildWhatsAppUrl(settings?.whatsapp_number)
  );

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen w-full flex-col overflow-x-clip bg-white font-sans text-slate-900">
        <Navbar
          businessName={settings?.business_name}
          logoUrl={settings?.logo_url}
          phoneNumber={settings?.phone_number}
          whatsappNumber={settings?.whatsapp_number}
        />

        <main className="flex-1 overflow-x-clip">{children}</main>

        <div className={hasMobileBar ? "pb-14 md:pb-0 bg-slate-900" : "bg-slate-900"}>
          <Footer settings={settings} />
        </div>

        <FloatingWhatsApp
          whatsappNumber={settings?.whatsapp_number}
          businessName={settings?.business_name}
        />

        <MobileStickyBar
          phoneNumber={settings?.phone_number}
          whatsappNumber={settings?.whatsapp_number}
          businessName={settings?.business_name}
        />
      </body>
    </html>
  );
}
