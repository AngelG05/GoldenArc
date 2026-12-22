import { Quote, Star } from "lucide-react";
import { hasText } from "@/lib/constants";
import type { Testimonial } from "@/types/database";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
            Client Stories
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            What Our Clients Say
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => {
            const clampedRating = Math.min(
              5,
              Math.max(1, Math.round(item.rating || 5))
            );
            return (
              <article
                key={item.id}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${clampedRating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={
                          index < clampedRating
                            ? "size-4 fill-amber-400 text-amber-400"
                            : "size-4 text-slate-200"
                        }
                      />
                    ))}
                  </div>
                  <Quote className="size-5 text-emerald-200" aria-hidden="true" />
                </div>

                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;{item.review_text}&rdquo;
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.client_name}
                  </p>
                  {hasText(item.client_location) ? (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.client_location.trim()}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

