# Golden Arc — Real Estate Platform

**Shaping Opportunities. Building Trust.**

Full-stack real estate advisory website and protected admin CMS for **Golden Arc**, serving the Chandigarh Tricity region (**Chandigarh, Mohali, and Panchkula**), along with surrounding growth corridors (**Aerocity, IT City, New Chandigarh, Zirakpur, and Kharar**).

Built with Next.js App Router, Supabase, Resend, and Google Gemini (`gemini-3.5-flash-lite`) for AI-assisted property listing entry via pasted broker messages and voice dictation.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Key Project Structure](#key-project-structure)
- [Environment Variables](#environment-variables)
- [Local Development Setup](#local-development-setup)
- [AI Listing Parser Reference](#ai-listing-parser-reference)
- [Security & Privacy Notes](#security--privacy-notes)
- [Deployment (Vercel + Supabase + Resend)](#deployment-vercel--supabase--resend)
- [Custom Domain & Going Live](#custom-domain--going-live)
- [Troubleshooting](#troubleshooting)
- [Client Handover Checklist](#client-handover-checklist)
- [License](#license)

---

## Features

### Public Website
- **Navigation & Core Pages:** Home, Properties, NRI Desk, Sell Property, About, and Contact.
- **Property Listings:** Structured residential and commercial listings covering plots, kothis, builder floors, flats, commercial SCO/SCF spaces, and agricultural land, with filtering by numeric INR price, property type, purpose, and Tricity zone.
- **Direct Contact & WhatsApp Click-to-Chat:** Click-to-call and `wa.me` WhatsApp buttons powered dynamically by Site Settings (uses standard click-to-chat links with no paid WhatsApp Business API or chatbot dependency).
- **Lead Capture & Instant Alerts:** Inquiry / site visit submissions saved to Supabase and forwarded via Resend email alerts through `POST /api/leads`.

### Protected Admin Workspace (`/admin`)
- **Authentication:** Supabase Auth-protected login (`/admin/login`) and workspace sidebar showing the signed-in admin account.
- **Dashboard:** Overview cards for Active Properties, Sold Properties, New Leads, and Recent Leads.
- **Listings Management:** Create (`/admin/properties/new`) and edit listings via a stateful `PropertyForm`, supporting media/brochure uploads, highlights, nearby landmarks, approvals, RERA details, featured flags, and listing status.
- **Leads & Testimonials:** Manage incoming inquiries (`/admin/leads`) and client testimonials.
- **Dynamic Site Settings (`/admin/settings`):** Update phone number, WhatsApp number, private Resend notification email, office address, and business hours directly in the `site_settings` table without redeploying.

### AI-Assisted Listing Creation (New Listings Only)
Mounted at the top of the **Add Property** form (hidden when editing existing listings):
- **Paste-Text → Auto-Fill (`POST /api/admin/parse-listing`):** Parses messy English, Hinglish, or Punjabi-English broker messages into structured listing fields using `gemini-3.5-flash-lite` and Zod validation.
- **Voice Dictation → Auto-Fill (`POST /api/admin/parse-listing-audio`):** Records voice notes in the browser via `MediaRecorder`, transcribes spoken Tricity property details, populates the textarea transcript for review, and fills matching form fields in a single Gemini call.
- **Safe Mapping Behavior:**
  - Normalizes prices (`Cr`, `Lakh`/`L`, monthly rent, ranges / `on call`) and Indian land/area units (`gaj`/`sq yd` → `Sq. Yards`, `sqft`/`sq.ft` → `Sq. Ft.`, `Marla`, `Kanal`, `Acres`).
  - Auto-generates the URL `slug` from the parsed title.
  - Only populates non-null / non-empty values so existing manual inputs remain untouched.
  - Leaves images, brochures, `featured`, and listing status unchanged, and never auto-submits the form.

---

## Tech Stack

| Layer | Technology | Version / Notes |
| :--- | :--- | :--- |
| Framework | Next.js (App Router) | `16.5.3` |
| UI Library | React | `19.3.1` |
| Language | TypeScript | Strict type-checking via `tsc --noEmit` |
| Styling | Tailwind CSS | `4.3.3` |
| Validation | Zod | `4.6.7` |
| Icons | `lucide-react` | Reused across admin and parser UI |
| Database, Auth & Storage | Supabase | Postgres, Auth, and media/document buckets |
| Email Delivery | Resend | Server-side lead notifications via `/api/leads` |
| AI SDK & Model | `@google/genai` | `3.12.0` (`gemini-3.5-flash-lite` default) |
| Package Manager | `npm` | `package-lock.json` committed |
| Hosting | Vercel | Git-connected production deployments |

---

## Key Project Structure

```text
.
├── app/
│   ├── admin/
│   │   └── (panel)/
│   │       └── properties/
│   │           └── new/
│   │               └── page.tsx               # Create listing page (hosts AI parser)
│   └── api/
│       ├── admin/
│       │   ├── parse-listing/
│       │   │   └── route.ts                   # POST text -> structured listing JSON
│       │   └── parse-listing-audio/
│       │       └── route.ts                   # POST audio -> transcript + listing JSON
│       └── leads/
│           └── route.ts                       # POST lead capture + Resend email alert
├── components/
│   ├── admin/
│   │   ├── ai-listing-parser.tsx              # Paste-text & voice dictation client UI
│   │   └── property-form.tsx                  # Stateful listing create/edit form
│   └── ui/
│       ├── button.tsx
│       ├── input.tsx
│       └── textarea.tsx
├── lib/
│   ├── ai/
│   │   └── listing-parser-schema.ts           # Shared Zod schemas, DB enums, JSON schemas, prompts
│   └── supabase/
│       ├── client.ts                          # Browser Supabase client
│       └── server.ts                          # Server Supabase client (auth checks)
├── .env.local                                 # Local secrets (gitignored — do not commit)
├── .gitignore
├── package.json
└── package-lock.json
```

---

## Environment Variables

Create `.env.local` in the project root for local development and mirror the same keys in **Vercel → Project Settings → Environment Variables**.

| Variable | Exposure | Required | Format & Notes |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes | Base project URL ending in `.supabase.co` (do **not** append `/rest/v1`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` *(or repo's publishable key)* | Public | Yes | Match the exact variable name used in `lib/supabase/` (JWT `eyJ...` or `sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` *(if referenced in repo)* | Server-only | If used | Match the exact server key name in `.env.local`; never prefix with `NEXT_PUBLIC_` |
| `RESEND_API_KEY` | Server-only | Yes | Starts with `re_...`; generated under the client's Resend account |
| `GEMINI_API_KEY` | Server-only | Yes | Google AI Studio key (supports newer `AQ.` and `AIza...` formats; no quotes or spaces) |
| `GEMINI_MODEL` | Server-only | Optional | Defaults to `gemini-3.5-flash-lite` if omitted |
| `NEXT_PUBLIC_SITE_URL` | Public | Recommended | Deployed origin (e.g., `https://your-project.vercel.app` or `https://yourdomain.in`) |

> **Important:** After editing `.env.local`, restart `npm run dev`. After changing variables in Vercel, trigger a **Redeploy** so Next.js rebuilds with the updated values.

---

## Local Development Setup

### Prerequisites
- Node.js (20.6+ recommended) and `npm`
- A Supabase project configured with the app's schema, RLS policies, storage buckets, and at least one confirmed Auth user for `/admin/login`
- A Resend account and API key
- A Google AI Studio API key (`GEMINI_API_KEY`)

### Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env.local` in the project root with all required variables listed above (no quotes around values, no trailing spaces).

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` for the public site and `http://localhost:3000/admin/login` for the admin workspace.

4. **Verify types, linting, and production build:**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

---

## AI Listing Parser Reference

Both endpoints live behind Supabase session authentication and share validation schemas and extraction instructions from `lib/ai/listing-parser-schema.ts`.

### Supported `ParsedListing` Fields
- **Identity & Location:** `title` (plus auto-generated `slug`), `purpose`, `property_type`, `location_zone`, `address_detail`
- **Pricing & Size:** `price_inr`, `price_display`, `area_value`, `area_unit`
- **Specifications:** `bedrooms`, `bathrooms`, `facing`, `road_width`, `possession_status`, `approval_status`, `rera_number`
- **Editorial & Context:** `description`, `highlights` (`string[]`), `nearby_landmarks` (`{ name, distance }[]`)

Enums in `listing-parser-schema.ts` are matched to the Supabase database schema/form values (covering purposes such as `buy`/`rent`/`investment`, Tricity zones, property types, area units, and possession statuses).

### `POST /api/admin/parse-listing`
- **Auth:** Requires active Supabase user session (`401` JSON if unauthenticated).
- **Request:** `application/json` — `{ "text": "<broker message>" }` (trimmed, `10`–`4000` characters).
- **Response (`200`):** `{ "data": ParsedListing }`.
- **Model Config:** `gemini-3.5-flash-lite` (overridable via `GEMINI_MODEL`), structured JSON output (`responseMimeType: "application/json"`, `responseJsonSchema`), `maxOutputTokens: 1500`.

### `POST /api/admin/parse-listing-audio`
- **Auth:** Requires active Supabase user session (`401` JSON if unauthenticated).
- **Request:** `multipart/form-data` with a `File` field named `audio`.
- **Limits:** Client recording auto-stops at **120 seconds (2:00)**; server enforces a **3.5 MB** cap (`413` above limit) to stay comfortably under Vercel's 4.5 MB request body limit.
- **Supported Audio MIME Types:** `audio/webm`, `audio/mp4`, `audio/m4a` (`audio/x-m4a` normalized), `audio/ogg`, `audio/mpeg` / `audio/mp3`, `audio/wav`, `audio/x-aac`, `audio/flac`, `audio/pcm` (parameters such as `;codecs=opus` are stripped before validation).
- **Browser Codec Selection:** Prefers `audio/webm;codecs=opus`, falling back through `audio/webm`, `audio/mp4`, `audio/ogg;codecs=opus`, `audio/ogg`, or the browser default. Mic tracks are stopped on Stop, Cancel, error, and unmount.
- **Response (`200`):** `{ "transcript": "...", "data": ParsedListing }`.

### Common HTTP Status Codes (Both Endpoints)

| Status | Meaning |
| :--- | :--- |
| `200` | Successfully parsed (and transcribed for audio) |
| `400` | Missing/malformed JSON body, text length out of bounds (`10`–`4000`), or missing/empty audio file |
| `401` | Unauthenticated admin session |
| `413` | Audio upload exceeds 3.5 MB limit |
| `415` | Unsupported audio MIME type |
| `422` | Response hit `MAX_TOKENS`, failed Zod schema validation, or silent/no-details audio clip |
| `429` | Upstream Gemini rate limit or quota reached — retry shortly |
| `500` | Missing server env var (`GEMINI_API_KEY`) |
| `502` | Empty/non-JSON model output or upstream `401`/`403` authentication error |

---

## Security & Privacy Notes

- **Secret Hygiene:** `.env.local` is ignored by `.gitignore`. Never commit API keys, paste keys into issues/PRs, or expose `RESEND_API_KEY`, `GEMINI_API_KEY`, or Supabase service-role keys with a `NEXT_PUBLIC_` prefix.
- **Auth Gates on AI Endpoints:** Both `/api/admin/parse-listing` and `/api/admin/parse-listing-audio` verify `supabase.auth.getUser()` before reading env vars or calling Gemini, returning JSON `401` for logged-out requests.
- **No Sensitive Logging:** Routes avoid logging API keys, raw pasted text, base64 audio payloads, or transcripts (only Zod validation `issues` are logged on schema mismatch).
- **PII Stripping & Free-Tier Gemini Terms:** System instructions strip broker/owner names, phone numbers, WhatsApp numbers, and emails from generated listing text. Because Google AI Studio free-tier requests may be used to improve Google's products, avoid pasting or dictating homeowner phone numbers unless paid billing is enabled on the client's Google Cloud project.
- **HTTPS Requirement:** Browser microphone access (`MediaRecorder` / `getUserMedia`) works only on `localhost` or `https://` origins.

---

## Deployment (Vercel + Supabase + Resend)

1. **Confirm Git Root & Clean Staging:**
   Ensure Git is initialized directly inside the project root (not a parent directory) and verify `.env.local` is absent from `git status`.
2. **Push to a Private GitHub Repository:**
   Push the `main` branch to a private repository owned by (or prepared for transfer to) the client.
3. **Import into Vercel:**
   - Select **Add New → Project** and import the repository (Framework Preset: **Next.js**).
   - Add all required environment variables from `.env.local`.
   - Click **Deploy**.
4. **Set `NEXT_PUBLIC_SITE_URL`:**
   After deployment finishes, copy the assigned `https://<project>.vercel.app` URL into `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables and trigger a **Redeploy**.
5. **Update Supabase Auth URLs:**
   In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to the live deployed URL.
   - Add `http://localhost:3000/**` and `https://<project>.vercel.app/**` to **Redirect URLs**.
6. **Smoke Test Live:**
   - Sign in at `/admin/login`.
   - Confirm `Site Settings` displays the intended phone, WhatsApp, office, and notification email values.
   - Test both **Auto-Fill Details** (text) and **Dictate Listing** (voice) on desktop and mobile over HTTPS.
   - Verify logged-out `POST` calls to `/api/admin/parse-listing` and `/api/admin/parse-listing-audio` return `401`.
   - Submit one test lead, verify it appears in `/admin/leads` and arrives in the inbox, then delete the test row.

> **Vercel Plan Note:** Vercel's free Hobby plan limits usage to personal or non-commercial sites under its Terms of Service. Staging on Hobby is fine during testing; for a live client business site, consider upgrading to Vercel Pro under the client's account.

---

## Custom Domain & Going Live

To switch from `.vercel.app` to a client-owned domain (e.g., `yourdomain.in` or `yourdomain.com`) with a **single rebuild**:

1. Register the domain under the **client's account and legal name** (note: `.in` domains require DigiLocker e-KYC verification and do not support WHOIS privacy masking).
2. Add the domain in **Vercel → Project Settings → Domains** and configure the exact `A` (`@`) and `CNAME` (`www`) DNS records provided by Vercel. (If using Cloudflare DNS, keep Vercel verification records set to **DNS only**.)
3. Add and verify the domain in **Resend → Domains** using the exact DKIM and SPF DNS records Resend provides.
4. Update `NEXT_PUBLIC_SITE_URL` in **Vercel → Settings → Environment Variables** to `https://yourdomain.in`.
5. Update **Site URL** and add `https://yourdomain.in/**` to **Redirect URLs** in **Supabase → Authentication → URL Configuration**.
6. Once Resend marks the domain `verified`, update the `from:` address in `app/api/leads/route.ts` from `onboarding@resend.dev` to an address on that domain (for example, `Golden Arc Leads <leads@yourdomain.in>`), then commit and push to `main` so Vercel rebuilds once with both the new `NEXT_PUBLIC_SITE_URL` and the updated Resend sender.

---

## Troubleshooting

| Issue | Likely Cause | Fix |
| :--- | :--- | :--- |
| Resend returns HTTP `403` | Using sandbox sender `onboarding@resend.dev` with a recipient email that doesn't match the Resend account email | Either match `Notification Email` in `/admin/settings` to the Resend account email, or verify a custom domain in Resend and update `from:` in `app/api/leads/route.ts` |
| AI parser returns `401` (browser) | Logged-out/expired Supabase session or newly created Gemini key still activating | Sign back into `/admin/login`; if Gemini key is brand new, wait ~1 minute and retry |
| AI parser returns `502` on upstream auth | Restricted/blocked key, or Vertex AI Express key used against AI Studio endpoint | Verify the key originates from Google AI Studio (`aistudio.google.com/apikey`) and that the project is active |
| AI parser returns `429` or `503` | Free-tier rate limit or temporary Gemini overload | Wait 15–30 seconds and retry |
| Voice dictation fails to start | Non-HTTPS origin, denied mic permission, or unsupported browser | Use `https://` or `localhost`, allow microphone permission, or fall back to text paste |
| Voice upload returns `413` | Recording exceeded 3.5 MB | Keep dictations under 2 minutes and retry |
| `Module not found` after file edits | Stale Next.js dev bundler cache | Stop dev server, remove `.next/`, and restart `npm run dev` |
| Env changes don't take effect | Dev server wasn't restarted or Vercel wasn't redeployed | Restart `npm run dev` locally; trigger **Redeploy** on Vercel |

---

## Client Handover Checklist

- [ ] Supabase project transferred to client's organization (or created under client ownership)
- [ ] Client's admin email added and confirmed in **Supabase → Authentication → Users**; temporary developer login removed
- [ ] `RESEND_API_KEY` and `GEMINI_API_KEY` issued under client-owned accounts; old developer keys revoked
- [ ] `Notification Email`, `Phone`, `WhatsApp`, `Office Address`, and `Office Hours` saved in `/admin/settings`
- [ ] Custom domain registered under client's account, connected to Vercel, and verified in Resend
- [ ] `from:` sender updated in `app/api/leads/route.ts` after domain verification
- [ ] Business logo, tagline, Punjab RERA registration number (once confirmed), About Us / NRI Desk copy, legal pages, initial property listings, and testimonials populated via `/admin`
- [ ] Google Business Profile updated with verified website URL, services, photos, and SEO description

---

## License

Private repository — proprietary application built for **Golden Arc**.
