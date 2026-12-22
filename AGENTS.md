# Project: GoldenArc Real Estate Platform

## Stack & Conventions
- Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, lucide-react.
- Supabase (`@supabase/supabase-js`, `@supabase/ssr`), `react-hook-form`, `zod`, `browser-image-compression`, `resend`.
- Mobile-first, clean light theme, high contrast, emerald/slate palette.
- All business details, copy, listings, and reviews are database-driven. Omit optional UI elements or render clean empty states when fields/tables are empty.
- Supabase tables, RLS policies, and storage buckets (`property-images`, `property-docs`, `site-assets`) already exist in the connected database. Connect directly to them.

## Existing Supabase Schema
- `site_settings` (singleton, `id = 1`): `business_name`, `tagline`, `logo_url`, `phone_number`, `whatsapp_number`, `notification_email`, `office_address`, `office_hours`, `office_map_embed_url`, `rera_number`, `about_content`, `nri_content`, `privacy_policy`, `disclaimer`, `updated_at`.
- `properties`: `id` (uuid), `slug` (unique), `title`, `purpose` (`buy` | `rent` | `investment`), `property_type` (`plot` | `kothi` | `builder_floor` | `flat` | `commercial_sco` | `agricultural_land`), `location_zone` (`Mohali` | `Aerocity` | `IT City` | `New Chandigarh` | `Zirakpur` | `Kharar` | `Panchkula` | `Chandigarh`), `address_detail`, `price_inr` (bigint, nullable), `price_display`, `area_value`, `area_unit` (`Marla` | `Kanal` | `Sq. Yards` | `Sq. Ft.` | `Acres`), `bedrooms`, `bathrooms`, `facing`, `road_width`, `possession_status` (`ready_to_move` | `under_construction` | `new_launch`), `approval_status`, `rera_number`, `description`, `highlights` (text[]), `images` (text[]), `video_url`, `floor_plan_url`, `brochure_url`, `google_maps_embed_url`, `nearby_landmarks` (jsonb: `[{name, distance}]`), `is_featured` (bool), `status` (`available` | `sold` | `hidden`), `created_at`.
- `leads`: `id` (uuid), `lead_type` (`site_visit` | `brochure_download` | `sell_property` | `nri_inquiry` | `callback`), `name`, `phone`, `email`, `property_id` (uuid, nullable), `budget_or_requirement`, `sell_property_details`, `status` (`new` | `contacted` | `closed`), `created_at`.
- `testimonials`: `id` (uuid), `client_name`, `client_location`, `rating` (1–5), `review_text`, `is_published` (bool), `created_at`.

## Verification Rule
After every task, run `npx tsc --noEmit` and `npm run build`, and fix any errors before reporting completion.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
