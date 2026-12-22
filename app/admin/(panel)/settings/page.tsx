import { getSiteSettings } from "@/lib/site-settings";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Site Settings
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Manage business details, contact numbers, logo, and dynamic page copy.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}

