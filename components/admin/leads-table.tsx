"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Phone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { formatPhoneHref, hasText } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Lead, LeadStatus, LeadType } from "@/types/database";

export interface LeadWithProperty extends Lead {
  property?: { title: string; slug: string } | null;
}

const LEAD_TYPE_FILTER_ITEMS: { value: string; label: string }[] = [
  { value: "all", label: "All Lead Types" },
  { value: "site_visit", label: "Site Visit" },
  { value: "brochure_download", label: "Brochure Download" },
  { value: "sell_property", label: "Sell Property" },
  { value: "nri_inquiry", label: "NRI Inquiry" },
  { value: "callback", label: "Callback" },
];

const LEAD_STATUS_FILTER_ITEMS: { value: string; label: string }[] = [
  { value: "all", label: "All Statuses" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

const STATUS_SELECT_ITEMS: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

const LEAD_TYPE_LABELS: Record<LeadType, string> = {
  site_visit: "Site Visit",
  brochure_download: "Brochure",
  sell_property: "Sell Property",
  nri_inquiry: "NRI Inquiry",
  callback: "Callback",
};

interface LeadsTableProps {
  initialLeads: LeadWithProperty[];
}

export function LeadsTable({ initialLeads }: LeadsTableProps) {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadWithProperty[]>(initialLeads);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (typeFilter !== "all" && lead.lead_type !== typeFilter) return false;
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      return true;
    });
  }, [leads, typeFilter, statusFilter]);

  async function handleStatusChange(id: string, nextStatus: LeadStatus) {
    setError(null);
    setBusyId(id);
    const prev = leads;
    setLeads((list) =>
      list.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
    );

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("leads")
        .update({ status: nextStatus })
        .eq("id", id);

      if (updateError) {
        setLeads(prev);
        setError(`Status update failed: ${updateError.message}`);
        return;
      }
      router.refresh();
    } catch {
      setLeads(prev);
      setError("Failed to update lead status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            items={LEAD_TYPE_FILTER_ITEMS}
            value={typeFilter}
            onValueChange={(v) => setTypeFilter(v ?? "all")}
          >
            <SelectTrigger className="h-9 w-[180px] rounded-xl border-slate-300 bg-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white text-slate-900">
              {LEAD_TYPE_FILTER_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={LEAD_STATUS_FILTER_ITEMS}
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v ?? "all")}
          >
            <SelectTrigger className="h-9 w-[160px] rounded-xl border-slate-300 bg-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white text-slate-900">
              {LEAD_STATUS_FILTER_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-sm text-slate-600">
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {filteredLeads.length}
          </span>{" "}
          {filteredLeads.length === 1 ? "lead" : "leads"}
        </p>
      </div>

      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          No leads match the selected filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Details</th>
                <th className="px-4 py-3.5">Quick Reply</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => {
                const phoneHref = formatPhoneHref(lead.phone);
                const whatsappUrl = buildWhatsAppUrl(
                  lead.phone,
                  `Hi ${lead.name}, thank you for contacting us!`
                );
                const dateLabel = new Date(lead.created_at).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "short", year: "numeric" }
                );

                return (
                  <tr key={lead.id} className="align-top hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{lead.name}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {lead.phone}
                      </p>
                      {hasText(lead.email) ? (
                        <p className="mt-0.5 break-all text-xs text-slate-500">
                          {lead.email}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[11px] text-slate-400">
                        {dateLabel}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge
                        variant="secondary"
                        className="bg-emerald-50 text-emerald-800"
                      >
                        {LEAD_TYPE_LABELS[lead.lead_type] ?? lead.lead_type}
                      </Badge>
                    </td>

                    <td className="max-w-xs px-4 py-3.5 text-xs text-slate-700">
                      {lead.property ? (
                        <Link
                          href={`/properties/${lead.property.slug}`}
                          target="_blank"
                          className="mb-1 block font-semibold text-emerald-700 hover:underline"
                        >
                          {lead.property.title}
                        </Link>
                      ) : null}
                      {hasText(lead.budget_or_requirement) ? (
                        <p className="leading-relaxed">
                          {lead.budget_or_requirement}
                        </p>
                      ) : null}
                      {hasText(lead.sell_property_details) ? (
                        <p className="mt-1 leading-relaxed text-slate-600">
                          {lead.sell_property_details}
                        </p>
                      ) : null}
                      {!lead.property &&
                      !hasText(lead.budget_or_requirement) &&
                      !hasText(lead.sell_property_details) ? (
                        <span className="text-slate-400">—</span>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        {phoneHref ? (
                          <a
                            href={phoneHref}
                            aria-label={`Call ${lead.name}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 hover:border-emerald-600 hover:bg-emerald-50"
                          >
                            <Phone className="size-3.5 text-emerald-700" />
                            Call
                          </a>
                        ) : null}
                        {whatsappUrl ? (
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${lead.name}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-700 px-2.5 text-xs font-medium text-white hover:bg-emerald-800"
                          >
                            <WhatsAppIcon className="size-3.5" />
                            WhatsApp
                          </a>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <Select
                        items={STATUS_SELECT_ITEMS}
                        value={lead.status}
                        disabled={busyId === lead.id}
                        onValueChange={(v) => {
                          if (v) handleStatusChange(lead.id, v as LeadStatus);
                        }}
                      >
                        <SelectTrigger className="h-8 w-[125px] rounded-lg border-slate-300 bg-white text-xs font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white text-slate-900">
                          {STATUS_SELECT_ITEMS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

