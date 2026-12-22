"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { hasText } from "@/lib/constants";
import type { Testimonial } from "@/types/database";

const RATING_ITEMS = [
  { value: "5", label: "5 Stars" },
  { value: "4", label: "4 Stars" },
  { value: "3", label: "3 Stars" },
  { value: "2", label: "2 Stars" },
  { value: "1", label: "1 Star" },
];

interface TestimonialsManagerProps {
  initialTestimonials: Testimonial[];
}

export function TestimonialsManager({
  initialTestimonials,
}: TestimonialsManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<Testimonial[]>(initialTestimonials);

  const [clientName, setClientName] = useState("");
  const [clientLocation, setClientLocation] = useState("");
  const [rating, setRating] = useState("5");
  const [reviewText, setReviewText] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!clientName.trim() || !reviewText.trim()) {
      setError("Client name and review text are required.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error: insertError } = await supabase
        .from("testimonials")
        .insert({
          client_name: clientName.trim(),
          client_location: hasText(clientLocation)
            ? clientLocation.trim()
            : null,
          rating: Number(rating) || 5,
          review_text: reviewText.trim(),
          is_published: isPublished,
        })
        .select("*")
        .single();

      if (insertError) {
        setError(`Failed to add review: ${insertError.message}`);
        return;
      }

      if (data) {
        setItems((prev) => [data as Testimonial, ...prev]);
      }
      setClientName("");
      setClientLocation("");
      setRating("5");
      setReviewText("");
      setIsPublished(true);
      router.refresh();
    } catch {
      setError("Unable to add review. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("testimonials")
        .delete()
        .eq("id", id);

      if (deleteError) {
        setError(`Failed to delete review: ${deleteError.message}`);
        return;
      }

      setItems((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    } catch {
      setError("Unable to delete review.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Add Testimonial Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <h2 className="text-base font-bold text-slate-900">
          Add Client Review
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="t-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Client Name *
            </label>
            <Input
              id="t-name"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Gurpreet Singh"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="t-loc"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Location (Optional)
            </label>
            <Input
              id="t-loc"
              value={clientLocation}
              onChange={(e) => setClientLocation(e.target.value)}
              placeholder="e.g. Mohali / Toronto"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Rating
            </label>
            <Select
              items={RATING_ITEMS}
              value={rating}
              onValueChange={(v) => setRating(v ?? "5")}
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {RATING_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="t-review"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Review Text *
            </label>
            <Textarea
              id="t-review"
              required
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share the client's feedback..."
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="size-4 accent-emerald-700"
            />
            Publish immediately on Home page
          </label>

          <Button
            type="submit"
            disabled={saving}
            className="h-10 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="size-4" />
            {saving ? "Adding..." : "Add Review"}
          </Button>
        </div>

        {error ? (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        ) : null}
      </form>

      {/* Existing Reviews */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          i < item.rating
                            ? "size-4 fill-amber-400 text-amber-400"
                            : "size-4 text-slate-200"
                        }
                      />
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={busyId === item.id}
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete review by ${item.client_name}`}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  &ldquo;{item.review_text}&rdquo;
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div>
                  <span className="font-semibold text-slate-900">
                    {item.client_name}
                  </span>
                  {hasText(item.client_location) ? (
                    <span className="text-slate-500">
                      {" "}
                      · {item.client_location}
                    </span>
                  ) : null}
                </div>
                <span
                  className={
                    item.is_published
                      ? "font-medium text-emerald-700"
                      : "text-slate-400"
                  }
                >
                  {item.is_published ? "Published" : "Hidden"}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No client reviews added yet.
        </div>
      )}
    </div>
  );
}

