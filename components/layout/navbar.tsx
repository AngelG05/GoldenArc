"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import {
  NAV_LINKS,
  formatPhoneHref,
  hasText,
  isSafeUrl,
} from "@/lib/constants";
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface NavbarProps {
  businessName?: string | null;
  logoUrl?: string | null;
  phoneNumber?: string | null;
  whatsappNumber?: string | null;
}

export function Navbar({
  businessName,
  logoUrl,
  phoneNumber,
  whatsappNumber,
}: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const showLogo = isSafeUrl(logoUrl);
  const showName = hasText(businessName);
  const phoneHref = formatPhoneHref(phoneNumber);
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    buildGeneralInquiryMessage(businessName)
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 rounded-md"
          aria-label={showName ? businessName.trim() : "Home"}
        >
          {showLogo ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={logoUrl.trim()}
              alt={showName ? businessName.trim() : "Logo"}
              className="h-9 w-auto max-w-[140px] shrink-0 object-contain"
            />
          ) : null}
          {showName ? (
            <span className="truncate text-lg font-bold tracking-tight text-slate-900">
              {businessName.trim()}
            </span>
          ) : null}
          {!showLogo && !showName ? (
            <span className="text-sm font-semibold text-slate-900">Home</span>
          ) : null}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {phoneHref && hasText(phoneNumber) ? (
            <a
              href={phoneHref}
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "h-9 border-slate-300 px-3.5 text-slate-800 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
              )}
            >
              <Phone className="size-4 text-emerald-700" />
              <span className="hidden xl:inline">{phoneNumber.trim()}</span>
              <span className="xl:hidden">Call</span>
            </a>
          ) : null}

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "default", size: "default" }),
                "h-9 bg-emerald-700 px-3.5 text-white hover:bg-emerald-800"
              )}
            >
              <WhatsAppIcon className="size-4" />
              <span>WhatsApp</span>
            </a>
          ) : null}
        </div>

        <div className="flex items-center lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className="size-10 text-slate-700 hover:bg-slate-100"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[82vw] max-w-xs bg-white p-0">
              <SheetHeader className="border-b border-slate-200 px-5 py-4">
                <SheetTitle className="flex items-center gap-2.5 text-left">
                  {showLogo ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={logoUrl.trim()}
                      alt={showName ? businessName.trim() : "Logo"}
                      className="h-8 w-auto max-w-[120px] shrink-0 object-contain"
                    />
                  ) : null}
                  {showName ? (
                    <span className="truncate text-base font-bold text-slate-900">
                      {businessName.trim()}
                    </span>
                  ) : (
                    <span className="text-base font-semibold text-slate-900">
                      Menu
                    </span>
                  )}
                </SheetTitle>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-3 py-4"
              >
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-emerald-50 text-emerald-800"
                          : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              {phoneHref || whatsappUrl ? (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2.5 p-4">
                    {phoneHref && hasText(phoneNumber) ? (
                      <a
                        href={phoneHref}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          "h-10 w-full justify-center border-slate-300 text-slate-900 hover:bg-slate-50"
                        )}
                      >
                        <Phone className="size-4 text-emerald-700" />
                        <span>{phoneNumber.trim()}</span>
                      </a>
                    ) : null}
                    {whatsappUrl ? (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          buttonVariants({ variant: "default", size: "lg" }),
                          "h-10 w-full justify-center bg-emerald-700 text-white hover:bg-emerald-800"
                        )}
                      >
                        <WhatsAppIcon className="size-4" />
                        <span>Chat on WhatsApp</span>
                      </a>
                    ) : null}
                  </div>
                </>
              ) : null}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

