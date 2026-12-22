"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SiteSettings } from "@/types/database";

interface SettingsFormProps {
  initialSettings: SiteSettings | null;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const router = useRouter();

  const [businessName, setBusinessName] = useState(
    initialSettings?.business_name ?? ""
  );
  const [tagline, setTagline] = useState(initialSettings?.tagline ?? "");
  const [logoUrl, setLogoUrl] = useState(initialSettings?.logo_url ?? "");
  const [phoneNumber, setPhoneNumber] = useState(
    initialSettings?.phone_number ?? ""
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings?.whatsapp_number ?? ""
  );
  const [notificationEmail, setNotificationEmail] = useState(
    initialSettings?.notification_email ?? ""
  );
  const [officeAddress, setOfficeAddress] = useState(
    initialSettings?.office_address ?? ""
  );
  const [officeHours, setOfficeHours] = useState(
    initialSettings?.office_hours ?? ""
  );
  const [officeMapEmbedUrl, setOfficeMapEmbedUrl] = useState(
    initialSettings?.office_map_embed_url ?? ""
  );
  const [reraNumber, setReraNumber] = useState(
    initialSettings?.rera_number ?? ""
  );
  const [aboutContent, setAboutContent] = useState(
    initialSettings?.about_content ?? ""
  );
  const [nriContent, setNriContent] = useState(
    initialSettings?.nri_content ?? ""
  );
  const [privacyPolicy, setPrivacyPolicy] = useState(
    initialSettings?.privacy_policy ?? ""
  );
  const [disclaimer, setDisclaimer] = useState(
    initialSettings?.disclaimer ?? ""
  );

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingLogo(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `logo-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("site-assets")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setError(`Logo upload failed: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("site-assets")
        .getPublicUrl(filePath);

      setLogoUrl(publicUrlData.publicUrl);
    } catch {
      setError("Failed to upload logo. Please try again.");
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    const toNull = (val: string) => (val.trim().length > 0 ? val.trim() : null);

    try {
      const supabase = createClient();
      const { error: upsertError } = await supabase.from("site_settings").upsert(
        {
          id: 1,
          business_name: toNull(businessName),
          tagline: toNull(tagline),
          logo_url: toNull(logoUrl),
          phone_number: toNull(phoneNumber),
          whatsapp_number: toNull(whatsappNumber),
          notification_email: toNull(notificationEmail),
          office_address: toNull(officeAddress),
          office_hours: toNull(officeHours),
          office_map_embed_url: toNull(officeMapEmbedUrl),
          rera_number: toNull(reraNumber),
          about_content: toNull(aboutContent),
          nri_content: toNull(nriContent),
          privacy_policy: toNull(privacyPolicy),
          disclaimer: toNull(disclaimer),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

      if (upsertError) {
        setError(`Save failed: ${upsertError.message}`);
        return;
      }

      setSaved(true);
      router.refresh();
    } catch {
      setError("Unable to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Business Identity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Business Identity
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="s-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Business Name
            </label>
            <Input
              id="s-name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. GoldenArc Properties"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-rera"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              RERA Number
            </label>
            <Input
              id="s-rera"
              value={reraNumber}
              onChange={(e) => setReraNumber(e.target.value)}
              placeholder="e.g. PBRERA-SAS81-REA..."
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="s-tagline"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Tagline
            </label>
            <Input
              id="s-tagline"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Short tagline shown in Hero and Footer"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Logo (site-assets bucket)
            </label>
            <div className="flex flex-wrap items-center gap-4">
              {logoUrl ? (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logoUrl}
                    alt="Current logo"
                    className="h-10 w-auto max-w-[160px] object-contain"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setLogoUrl("")}
                    aria-label="Remove logo"
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ) : null}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-600 hover:bg-emerald-50">
                {uploadingLogo ? (
                  <Loader2 className="size-4 animate-spin text-emerald-700" />
                ) : (
                  <ImagePlus className="size-4 text-emerald-700" />
                )}
                <span>{uploadingLogo ? "Uploading..." : "Upload Logo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Office */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Contact &amp; Office Details
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="s-phone"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Phone Number
            </label>
            <Input
              id="s-phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 98765 43210"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-whatsapp"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              WhatsApp Number
            </label>
            <Input
              id="s-whatsapp"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="9876543210"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Notification Email (Private Resend Alerts)
            </label>
            <Input
              id="s-email"
              type="email"
              value={notificationEmail}
              onChange={(e) => setNotificationEmail(e.target.value)}
              placeholder="alerts@example.com"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-hours"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Office Hours
            </label>
            <Input
              id="s-hours"
              value={officeHours}
              onChange={(e) => setOfficeHours(e.target.value)}
              placeholder="Mon–Sat, 10:00 AM – 7:00 PM"
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="s-address"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Office Address
            </label>
            <Textarea
              id="s-address"
              rows={2}
              value={officeAddress}
              onChange={(e) => setOfficeAddress(e.target.value)}
              placeholder="SCO 12, Sector 68, Mohali..."
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="s-map"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Office Google Maps Embed URL
            </label>
            <Input
              id="s-map"
              value={officeMapEmbedUrl}
              onChange={(e) => setOfficeMapEmbedUrl(e.target.value)}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>
        </div>
      </section>

      {/* Page Content */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-900">
          Dynamic Page Copy
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="s-about"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              About Page Content (/about)
            </label>
            <Textarea
              id="s-about"
              rows={4}
              value={aboutContent}
              onChange={(e) => setAboutContent(e.target.value)}
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-nri"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              NRI Desk Content (/nri-desk)
            </label>
            <Textarea
              id="s-nri"
              rows={4}
              value={nriContent}
              onChange={(e) => setNriContent(e.target.value)}
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-privacy"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Privacy Policy (/privacy-policy)
            </label>
            <Textarea
              id="s-privacy"
              rows={4}
              value={privacyPolicy}
              onChange={(e) => setPrivacyPolicy(e.target.value)}
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="s-disclaimer"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Disclaimer (/disclaimer)
            </label>
            <Textarea
              id="s-disclaimer"
              rows={4}
              value={disclaimer}
              onChange={(e) => setDisclaimer(e.target.value)}
              className="rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>
        </div>
      </section>

      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {saved ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="size-4 shrink-0" />
          Site settings saved successfully.
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={saving || uploadingLogo}
          className="h-11 rounded-xl bg-emerald-700 px-6 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {saving ? "Saving..." : "Save Site Settings"}
        </Button>
      </div>
    </form>
  );
}

