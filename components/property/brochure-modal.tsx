"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckCircle2, Download, FileDown } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const brochureSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(
      (digits) => /^[6-9]\d{9}$/.test(digits),
      "Please enter a valid 10-digit Indian mobile number"
    ),
  website: z.string().optional(),
});

interface BrochureFormValues {
  name: string;
  phone: string;
  website: string;
}

interface BrochureModalProps {
  propertyId: string;
  propertyTitle: string;
  brochureUrl: string;
}

export function BrochureModal({
  propertyId,
  propertyTitle,
  brochureUrl,
}: BrochureModalProps) {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BrochureFormValues>({
    defaultValues: {
      name: "",
      phone: "",
      website: "",
    },
  });

  function triggerDownload() {
    const link = document.createElement("a");
    link.href = brochureUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("download", "");
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function onSubmit(values: BrochureFormValues) {
    setServerError(null);
    const parsed = brochureSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "phone") {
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
          lead_type: "brochure_download",
          name: parsed.data.name,
          phone: parsed.data.phone,
          property_id: propertyId,
          property_title: propertyTitle,
          website: parsed.data.website,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setServerError(
          data.error ?? "Unable to unlock brochure right now. Please try again."
        );
        return;
      }

      setUnlocked(true);
      reset();
      triggerDownload();
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl border-slate-300 bg-white text-sm font-semibold text-slate-900 hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800"
          />
        }
      >
        <FileDown className="size-4 text-emerald-700" />
        Download Brochure (PDF)
      </DialogTrigger>

      <DialogContent className="bg-white p-6 text-slate-900 sm:max-w-md">
        {unlocked ? (
          <div className="space-y-4 py-2 text-center">
            <CheckCircle2 className="mx-auto size-11 text-emerald-700" />
            <DialogHeader className="items-center text-center">
              <DialogTitle className="text-lg font-bold text-slate-900">
                Brochure Ready
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                Your download should start automatically. Use the button below if it didn&apos;t open.
              </DialogDescription>
            </DialogHeader>
            <a
              href={brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-10 w-full rounded-xl bg-emerald-700 text-white hover:bg-emerald-800"
              )}
            >
              <Download className="size-4" />
              Download PDF Brochure
            </a>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-slate-900">
                Download Property Brochure
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                Enter your name and 10-digit mobile number to unlock the brochure for{" "}
                <span className="font-medium text-slate-800">{propertyTitle}</span>.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-2 space-y-3.5"
              noValidate
            >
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
                  htmlFor="brochure-name"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Full Name *
                </label>
                <Input
                  id="brochure-name"
                  placeholder="Your name"
                  autoComplete="name"
                  className="h-10 rounded-xl border-slate-300 bg-white text-sm"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="brochure-phone"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  10-Digit Mobile Number *
                </label>
                <Input
                  id="brochure-phone"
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
                  <p className="mt-1 text-xs text-red-600">
                    {errors.phone.message}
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
                {isSubmitting ? "Unlocking..." : "Submit & Download PDF"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

