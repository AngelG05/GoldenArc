import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/database";

/**
 * Fetches the singleton site_settings row (id = 1).
 * Cached per request via React.cache so layout and page share one query.
 * Returns null gracefully when the row is missing or the query fails.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings | null> => {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as SiteSettings;
  } catch {
    return null;
  }
});

