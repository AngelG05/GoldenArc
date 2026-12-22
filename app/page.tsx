import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";
import { HeroSearch } from "@/components/home/hero-search";
import { FeaturedProperties } from "@/components/home/featured-properties";
import { BrowseByLocation } from "@/components/home/browse-by-location";
import { ActionBanners } from "@/components/home/action-banners";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { OfficeTrustStrip } from "@/components/home/office-trust-strip";
import type { LocationZone, Property, Testimonial } from "@/types/database";

export default async function HomePage() {
  const settings = await getSiteSettings();

  let featuredProperties: Property[] = [];
  let testimonials: Testimonial[] = [];
  const locationCounts: Partial<Record<LocationZone, number>> = {};

  try {
    const supabase = await createClient();

    const [featuredRes, testimonialsRes, locationsRes] = await Promise.all([
      supabase
        .from("properties")
        .select("*")
        .eq("is_featured", true)
        .eq("status", "available")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("testimonials")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("properties")
        .select("location_zone")
        .eq("status", "available"),
    ]);

    if (!featuredRes.error && featuredRes.data) {
      featuredProperties = featuredRes.data as Property[];
    }
    if (!testimonialsRes.error && testimonialsRes.data) {
      testimonials = testimonialsRes.data as Testimonial[];
    }
    if (!locationsRes.error && locationsRes.data) {
      for (const row of locationsRes.data as { location_zone: LocationZone }[]) {
        const zone = row.location_zone;
        locationCounts[zone] = (locationCounts[zone] ?? 0) + 1;
      }
    }
  } catch {
    // Graceful empty-state fallback when Supabase is unreachable.
  }

  return (
    <>
      <HeroSearch
        businessName={settings?.business_name}
        tagline={settings?.tagline}
        reraNumber={settings?.rera_number}
      />

      <FeaturedProperties properties={featuredProperties} />

      <BrowseByLocation counts={locationCounts} />

      <ActionBanners
        whatsappNumber={settings?.whatsapp_number}
        businessName={settings?.business_name}
      />

      <TestimonialsSection testimonials={testimonials} />

      <OfficeTrustStrip settings={settings} />
    </>
  );
}
