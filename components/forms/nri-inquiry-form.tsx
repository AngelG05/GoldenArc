"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckCircle2, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const nriSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(
      (digits) => /^[6-9]\d{9}$/.test(digits),
      "Enter a valid 10-digit Indian mobile / WhatsApp number"
    ),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  requirement: z
    .string()
    .trim()
    .min(5, "Please share your property requirement or preferred time to call")
    .max(500, "Keep requirement under 500 characters"),
  website: z.string().optional(),
});

interface NriFormValues {
  name: string;
  phone: string;
  email: string;
  requirement: string;
  website: string;
}

export function NriInquiryForm() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NriFormValues>({
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      requirement: "",
      website: "",
    },
  });

  async function onSubmit(values: NriFormValues) {
    setServerError(null);
    const parsed = nriSchema.safeParse(values);

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === "name" ||
          field === "phone" ||
          field === "email" ||
          field === "requirement"
        ) {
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
          lead_type: "nri_inquiry",
          name: parsed.data.name,
          phone: parsed.data.phone,
          email: parsed.data.email || "",
          budget_or_requirement: parsed.data.requirement,
          website: parsed.data.website,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setServerError(
          data.error ?? "Unable to submit your inquiry. Please try again."
        );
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
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-7 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-700" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">
          NRI Inquiry Submitted
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Thank you. Our NRI Desk advisor will reach out at your convenience.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSubmitted(false)}
          className="mt-5 border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100"
        >
          Send another inquiry
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex items-center gap-2.5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Globe2 className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">NRI Desk Inquiry</h2>
          <p className="text-xs text-slate-600">
            Request a video consultation or property shortlist.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5" noValidate>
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
            htmlFor="nri-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Full Name *
          </label>
          <Input
            id="nri-name"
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
            htmlFor="nri-phone"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            10-Digit Indian Mobile / WhatsApp *
          </label>
          <Input
            id="nri-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="e.g. 9876543210"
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
            htmlFor="nri-email"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Email (Optional)
          </label>
          <Input
            id="nri-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="nri-requirement"
            className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Budget &amp; Requirement *
          </label>
          <Textarea
            id="nri-requirement"
            rows={4}
            placeholder="Preferred location, property type, budget, and your time zone..."
            className="rounded-xl border-slate-300 bg-white text-sm"
            aria-invalid={Boolean(errors.requirement)}
            {...register("requirement")}
          />
          {errors.requirement ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.requirement.message}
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
          className="h-11 w-full rounded-xl bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {isSubmitting ? "Submitting..." : "Request NRI Consultation"}
        </Button>
      </form>
    </div>
  );
}

