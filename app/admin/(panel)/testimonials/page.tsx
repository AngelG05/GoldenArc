import { createClient } from "@/lib/supabase/server";
import { TestimonialsManager } from "@/components/admin/testimonials-manager";
import type { Testimonial } from "@/types/database";

export default async function AdminTestimonialsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("testimonials")
    .select("*")
    .order("created_at", { ascending: false });

  const testimonials = (data ?? []) as Testimonial[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Testimonials
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Add or remove client reviews displayed on the Home page.
        </p>
      </div>

      <TestimonialsManager initialTestimonials={testimonials} />
    </div>
  );
}

