"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckCircle2, Home } from "lucide-react";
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
import {
  LOCATION_ZONES,
  PROPERTY_TYPE_OPTIONS,
  hasText,
} from "@/lib/constants";

const sellSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(
      (digits) => /^[6-9]\d{9}$/.test(digits),
      "Enter a valid 10-digit Indian mobile number"
    ),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  property_type: z.string().trim().min(1, "Select a property type"),
  location_zone: z.string().trim().min(1, "Select a location"),
  expected_price: z.string().trim().max(100).optional(),
  details: z
    .string()
    .trim()
    .min(10, "Please share a few details about your property (area, sector, etc.)")
    .max(1500, "Keep details under 1500 characters"),
  website: z.string().optional(),
});

interface SellFormValues {
  name: string;
  phone: string;
  email: string;
  expected_price: string;
  details: string;
  website: string;
}

const TYPE_ITEMS = PROPERTY_TYPE_OPTIONS.map((o) => ({
  value: o.label,
  label: o.label,
}));

const LOCATION_ITEMS = LOCATION_ZONES.map((z) => ({
  value: z,
  label: z,
}));

export function SellPropertyForm() {
  const [propertyType, setPropertyType] = useState<string>(TYPE_ITEMS[0].value);
  const [locationZone, setLocationZone] = useState<string>(LOCATION_ITEMS[0].value);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SellFormValues>({
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      expected_price: "",
      details: "",
      website: "",
    },
  });

  async function onSubmit(values: SellFormValues) {
    setServerError(null);
    const parsed = sellSchema.safeParse({
      ...values,
      property_type: propertyType,
      location_zone: locationZone,
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === "name" ||
          field === "phone" ||
          field === "email" ||
          field === "expected_price" ||
          field === "details"
        ) {
          setError(field, { message: issue.message });
        }
      }
      return;
    }

    const summaryParts = [
      `Type: ${parsed.data.property_type}`,
      `Location: ${parsed.data.location_zone}`,
      hasText(parsed.data.expected_price)
        ? `Expected Price: ${parsed.data.expected_price}`
        : null,
      `Details: ${parsed.data.details}`,
    ].filter(Boolean);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_type: "sell_property",
          name: parsed.data.name,
          phone: parsed.data.phone,
          email: parsed.data.email || "",
          budget_or_requirement: hasText(parsed.data.expected_price)
            ? parsed.data.expected_price
            : null,
          sell_property_details: summaryParts.join(" | "),
          website: parsed.data.website,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setServerError(
          data.error ?? "Unable to submit your property details. Please try again."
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
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <CheckCircle2 className="mx-auto size-11 text-emerald-700" />
        <h2 className="mt-3 text-xl font-bold text-slate-900">
          Property Details Received
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Thank you for submitting your property. Our team will review the details and contact you shortly.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => setSubmitted(false)}
          className="mt-5 border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100"
        >
          Submit another property
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-2.5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Home className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Submit Property Details
          </h2>
          <p className="text-xs text-slate-600">
            Share basic property information and we will get in touch.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register("website")}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sell-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Full Name *
            </label>
            <Input
              id="sell-name"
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
              htmlFor="sell-phone"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              10-Digit Mobile *
            </label>
            <Input
              id="sell-phone"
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
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sell-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Email (Optional)
            </label>
            <Input
              id="sell-email"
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
              htmlFor="sell-expected-price"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Expected Price (Optional)
            </label>
            <Input
              id="sell-expected-price"
              placeholder="e.g. ₹2.5 Cr"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
              {...register("expected_price")}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sell-type"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Property Type
            </label>
            <Select
              items={TYPE_ITEMS}
              value={propertyType}
              onValueChange={(v) => setPropertyType(v ?? TYPE_ITEMS[0].value)}
            >
              <SelectTrigger
                id="sell-type"
                className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
              >
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {TYPE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="sell-location"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Location Zone
            </label>
            <Select
              items={LOCATION_ITEMS}
              value={locationZone}
              onValueChange={(v) => setLocationZone(v ?? LOCATION_ITEMS[0].value)}
            >
              <SelectTrigger
                id="sell-location"
                className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
              >
                <SelectValue placeholder="Select Location" />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {LOCATION_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label
            htmlFor="sell-details"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Property Details *
          </label>
          <Textarea
            id="sell-details"
            rows={4}
            placeholder="Sector/locality, plot/built-up area, facing, floor, approval status, etc."
            className="rounded-xl border-slate-300 bg-white text-sm"
            aria-invalid={Boolean(errors.details)}
            {...register("details")}
          />
          {errors.details ? (
            <p className="mt-1 text-xs text-red-600">{errors.details.message}</p>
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
          {isSubmitting ? "Submitting..." : "Submit Property for Sale"}
        </Button>
      </form>
    </div>
  );
}

