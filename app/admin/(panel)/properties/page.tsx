import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { PropertiesTable } from "@/components/admin/properties-table";
import type { Property } from "@/types/database";
import { cn } from "@/lib/utils";

export default async function AdminPropertiesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false });

  const properties = (data ?? []) as Property[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Properties
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Manage listings, availability status, and featured placement.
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

      <PropertiesTable initialProperties={properties} />
    </div>
  );
}

