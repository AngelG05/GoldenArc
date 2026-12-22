"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  PROPERTY_TYPE_LABELS,
  formatPrice,
} from "@/lib/constants";
import type { Property, PropertyStatus } from "@/types/database";
import { cn } from "@/lib/utils";

interface PropertiesTableProps {
  initialProperties: Property[];
}

const STATUS_OPTIONS: { value: PropertyStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "sold", label: "Sold" },
  { value: "hidden", label: "Hidden" },
];

export function PropertiesTable({ initialProperties }: PropertiesTableProps) {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(id: string, nextStatus: PropertyStatus) {
    setError(null);
    setBusyId(id);
    const prev = properties;
    setProperties((list) =>
      list.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
    );

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("properties")
        .update({ status: nextStatus })
        .eq("id", id);

      if (updateError) {
        setProperties(prev);
        setError(`Failed to update status: ${updateError.message}`);
        return;
      }
      router.refresh();
    } catch {
      setProperties(prev);
      setError("Failed to update status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleFeatured(id: string, current: boolean) {
    setError(null);
    setBusyId(id);
    const prev = properties;
    setProperties((list) =>
      list.map((p) => (p.id === id ? { ...p, is_featured: !current } : p))
    );

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("properties")
        .update({ is_featured: !current })
        .eq("id", id);

      if (updateError) {
        setProperties(prev);
        setError(`Failed to update featured flag: ${updateError.message}`);
        return;
      }
      router.refresh();
    } catch {
      setProperties(prev);
      setError("Failed to update featured flag.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) {
      return;
    }

    setError(null);
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("properties")
        .delete()
        .eq("id", id);

      if (deleteError) {
        setError(`Failed to delete property: ${deleteError.message}`);
        return;
      }

      setProperties((list) => list.filter((p) => p.id !== id));
      router.refresh();
    } catch {
      setError("Failed to delete property.");
    } finally {
      setBusyId(null);
    }
  }

  if (properties.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-base font-semibold text-slate-900">
          No properties added yet
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Create your first property listing to showcase it on the website.
        </p>
        <Link
          href="/admin/properties/new"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "mt-5 h-10 bg-emerald-700 px-5 text-white hover:bg-emerald-800"
          )}
        >
          Add Property
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Property</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Price</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-center">Featured</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {properties.map((property) => {
              const priceText = formatPrice(
                property.price_inr,
                property.price_display
              );
              const isBusy = busyId === property.id;

              return (
                <tr key={property.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {property.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {PROPERTY_TYPE_LABELS[property.property_type] ??
                        property.property_type}{" "}
                      · /{property.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {property.location_zone}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {priceText ?? "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = property.status === opt.value;
                        const activeStyle =
                          opt.value === "available"
                            ? "bg-emerald-700 text-white"
                            : opt.value === "sold"
                            ? "bg-red-600 text-white"
                            : "bg-slate-700 text-white";
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleStatusChange(property.id, opt.value)
                            }
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                              active
                                ? activeStyle
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleToggleFeatured(property.id, property.is_featured)
                      }
                      aria-label={
                        property.is_featured
                          ? "Remove from featured"
                          : "Mark as featured"
                      }
                      className={`inline-flex size-8 items-center justify-center rounded-lg border transition-colors ${
                        property.is_featured
                          ? "border-amber-300 bg-amber-50 text-amber-500"
                          : "border-slate-200 bg-white text-slate-300 hover:text-amber-400"
                      }`}
                    >
                      <Star
                        className={`size-4 ${
                          property.is_featured ? "fill-amber-400" : ""
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {property.status !== "hidden" ? (
                        <Link
                          href={`/properties/${property.slug}`}
                          target="_blank"
                          aria-label={`View ${property.title}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <ExternalLink className="size-3.5" />
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/properties/${property.id}/edit`}
                        aria-label={`Edit ${property.title}`}
                        className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
                      >
                        <Pencil className="size-3.5" />
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={isBusy}
                        onClick={() => handleDelete(property.id, property.title)}
                        aria-label={`Delete ${property.title}`}
                        className="size-8 border border-slate-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

