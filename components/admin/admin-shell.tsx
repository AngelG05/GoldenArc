"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/properties", label: "Properties", icon: Building2, exact: false },
  { href: "/admin/leads", label: "Leads", icon: Users, exact: false },
  {
    href: "/admin/testimonials",
    label: "Testimonials",
    icon: MessageSquareQuote,
    exact: false,
  },
  { href: "/admin/settings", label: "Site Settings", icon: Settings, exact: false },
] as const;

interface AdminShellProps {
  userEmail: string;
  children: React.ReactNode;
}

export function AdminShell({ userEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav className="flex flex-col gap-1" aria-label="Admin navigation">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open admin menu"
                  className="size-9 border-slate-300"
                />
              }
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[80vw] max-w-xs bg-white p-0">
              <SheetHeader className="border-b border-slate-200 px-5 py-4">
                <SheetTitle className="text-left text-base font-bold text-slate-900">
                  Admin Panel
                </SheetTitle>
              </SheetHeader>
              <div className="flex h-full flex-col justify-between p-4">
                {renderNavLinks(() => setMobileOpen(false))}
                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <p className="truncate px-2 text-xs text-slate-500">
                    {userEmail}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="w-full justify-start border-slate-300 text-slate-700"
                  >
                    <LogOut className="size-4" />
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <span className="text-sm font-bold text-slate-900">Admin Panel</span>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"
        >
          Live Site
          <ExternalLink className="size-3.5" />
        </Link>
      </div>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div>
              <div className="mb-4 border-b border-slate-100 px-2 pb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  Admin Workspace
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {userEmail}
                </p>
              </div>
              {renderNavLinks()}
            </div>

            <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <ExternalLink className="size-3.5" />
                View Live Site
              </Link>
              <Button
                type="button"
                variant="ghost"
                onClick={handleSignOut}
                disabled={signingOut}
                className="w-full justify-start rounded-xl px-3.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="size-3.5" />
                {signingOut ? "Signing out..." : "Sign Out"}
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

