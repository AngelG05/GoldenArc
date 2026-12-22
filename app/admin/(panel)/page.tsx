import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Plus,
  Settings,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Lead } from "@/types/database";
import { cn } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [activeRes, soldRes, newLeadsRes, recentLeadsRes] = await Promise.all([
    supabase
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("status", "available"),
    supabase
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("status", "sold"),
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const activeCount = activeRes.count ?? 0;
  const soldCount = soldRes.count ?? 0;
  const newLeadsCount = newLeadsRes.count ?? 0;
  const recentLeads = (recentLeadsRes.data ?? []) as Lead[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Overview of your listings and incoming inquiries.
          </p>
        </div>

        <Link
          href="/admin/properties/new"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-10 bg-emerald-700 px-4 text-white hover:bg-emerald-800"
          )}
        >
          <Plus className="size-4" />
          Add Property
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Properties
            </span>
            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Building2 className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{activeCount}</p>
          <Link
            href="/admin/properties"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
          >
            Manage listings
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sold Properties
            </span>
            <div className="flex size-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <CheckCircle2 className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{soldCount}</p>
          <Link
            href="/admin/properties"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:underline"
          >
            View all properties
            <ArrowRight className="size-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              New Leads
            </span>
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Users className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {newLeadsCount}
          </p>
          <Link
            href="/admin/leads"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
          >
            Review leads
            <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>

      {/* Recent Leads */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Recent Leads</h2>
          <Link
            href="/admin/leads"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            View all
          </Link>
        </div>

        {recentLeads.length > 0 ? (
          <div className="mt-4 divide-y divide-slate-100">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{lead.name}</p>
                  <p className="text-xs text-slate-500">
                    {lead.phone} · {lead.lead_type.replaceAll("_", " ")}
                  </p>
                </div>
                <Badge
                  variant={lead.status === "new" ? "default" : "secondary"}
                  className={
                    lead.status === "new"
                      ? "bg-emerald-700 text-white"
                      : "text-slate-700"
                  }
                >
                  {lead.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No leads yet.</p>
        )}
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/settings"
          className={cn(
            buttonVariants({ variant: "outline", size: "default" }),
            "h-9 border-slate-300 bg-white text-slate-700"
          )}
        >
          <Settings className="size-4 text-emerald-700" />
          Edit Site Settings
        </Link>
      </div>
    </div>
  );
}

