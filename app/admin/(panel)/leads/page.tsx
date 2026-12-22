import { createClient } from "@/lib/supabase/server";
import {
  LeadsTable,
  type LeadWithProperty,
} from "@/components/admin/leads-table";

export default async function AdminLeadsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("*, property:properties(title, slug)")
    .order("created_at", { ascending: false });

  const leads = (data ?? []) as LeadWithProperty[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Leads
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Filter inquiries, reply on Call or WhatsApp, and update lead status.
        </p>
      </div>

      <LeadsTable initialLeads={leads} />
    </div>
  );
}

