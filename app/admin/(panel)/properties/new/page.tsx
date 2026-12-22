import { PropertyForm } from "@/components/admin/property-form";

export default function NewPropertyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Add Property
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Create a new listing with compressed WebP images and documents.
        </p>
      </div>

      <PropertyForm />
    </div>
  );
}

