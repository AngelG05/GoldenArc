"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarCheck2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const siteVisitSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(
      (digits) => /^[6-9]\d{9}$/.test(digits),
      "Enter a valid 10-digit Indian mobile number"
    ),
  preferred_time: z
    .string()
    .trim()
    .max(250, "Keep your note under 250 characters")
    .optional(),
  website: z.string().optional(),
});

interface SiteVisitFormValues {
  name: string;
  phone: string;
  preferred_time: string;
  website: string;
}

interface SiteVisitFormProps {
  propertyId: string;
  propertyTitle: string;
}

export function SiteVisitForm({
  propertyId,
  propertyTitle,
}: SiteVisitFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SiteVisitFormValues>({
    defaultValues: {
      name: "",
      phone: "",
      preferred_time: "",
      website: "",
    },
  });

  async function onSubmit(values: SiteVisitFormValues) {
    setServerError(null);
    const parsed = siteVisitSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "phone" || field === "preferred_time") {
          setError(field, { message: issue.message });
        }
      }
      return;
    }

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_type: "site_visit",
          name: parsed.data.name,
          phone: parsed.data.phone,
          property_id: propertyId,
          property_title: propertyTitle,
          budget_or_requirement: parsed.data.preferred_time || null,
          website: parsed.data.website,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setServerError(data.error ?? "Unable to submit request. Please try again.");
        return;
      }

      setSubmitted(true);
      reset();
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
        <CheckCircle2 className="mx-auto size-9 text-emerald-700" />
        <h3 className="mt-2.5 text-base font-semibold text-slate-900">
          Site Visit Requested
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Thank you! Our team will call you shortly to confirm your visit.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSubmitted(false)}
          className="mt-4 border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100"
        >
          Request another time
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
      <div className="flex items-center gap-2">
        <CalendarCheck2 className="size-5 text-emerald-700" />
        <h3 className="text-base font-semibold text-slate-900">
          Schedule a Site Visit
        </h3>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        Leave your details and we will arrange a guided tour.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3" noValidate>
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register("website")}
        />
        <div>
          <label
            htmlFor="visit-name"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Full Name *
          </label>
          <Input
            id="visit-name"
            placeholder="Your name"
            autoComplete="name"
            className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name ? (
            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="visit-phone"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Phone Number *
          </label>
          <Input
            id="visit-phone"
            type="tel"
            inputMode="tel"
            placeholder="10-digit mobile number"
            autoComplete="tel"
            className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="visit-time"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Preferred Date / Time
          </label>
          <Input
            id="visit-time"
            placeholder="e.g. This Saturday afternoon"
            className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            aria-invalid={Boolean(errors.preferred_time)}
            {...register("preferred_time")}
          />
          {errors.preferred_time ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.preferred_time.message}
            </p>
          ) : null}
        </div>

        {serverError ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {serverError}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full rounded-xl bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {isSubmitting ? "Submitting..." : "Book Site Visit"}
        </Button>
      </form>
    </div>
  );
}

