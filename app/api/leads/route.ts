import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/site-settings";
import { hasText } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

const leadSchema = z.object({
  lead_type: z.enum([
    "site_visit",
    "brochure_download",
    "sell_property",
    "nri_inquiry",
    "callback",
  ]),
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(120, "Name is too long"),
  phone: z
    .string()
    .trim()
    .transform(normalizeIndianPhone)
    .refine(
      (digits) => /^[6-9]\d{9}$/.test(digits),
      "Please enter a valid 10-digit Indian mobile number"
    ),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  property_id: z.string().uuid().optional().nullable(),
  property_title: z.string().trim().max(200).optional().nullable(),
  budget_or_requirement: z.string().trim().max(500).optional().nullable(),
  sell_property_details: z.string().trim().max(2000).optional().nullable(),
  website: z.string().optional(),
});

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const LEAD_TYPE_LABELS: Record<
  z.infer<typeof leadSchema>["lead_type"],
  string
> = {
  site_visit: "Site Visit Request",
  brochure_download: "Brochure Download Lead",
  sell_property: "Sell Property Inquiry",
  nri_inquiry: "NRI Desk Inquiry",
  callback: "Callback Request",
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silently accept & drop spam submissions that fill the honeypot field.
  if (
    body &&
    typeof body === "object" &&
    "website" in body &&
    typeof (body as { website?: unknown }).website === "string" &&
    hasText((body as { website: string }).website)
  ) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Please check your details." },
      { status: 400 }
    );
  }

  const payload = parsed.data;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("leads")
      .insert({
        lead_type: payload.lead_type,
        name: payload.name,
        phone: payload.phone,
        email: hasText(payload.email) ? payload.email : null,
        property_id: payload.property_id ?? null,
        budget_or_requirement: hasText(payload.budget_or_requirement)
          ? payload.budget_or_requirement
          : null,
        sell_property_details: hasText(payload.sell_property_details)
          ? payload.sell_property_details
          : null,
        status: "new",
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Unable to save your request right now. Please try again." },
        { status: 500 }
      );
    }

    // Best-effort email notification via Resend (never blocks response).
    try {
      const resendKey = process.env.RESEND_API_KEY;
      const settings = await getSiteSettings();
      const recipient = settings?.notification_email;

      if (hasText(resendKey) && hasText(recipient)) {
        const resend = new Resend(resendKey);
        const typeLabel = LEAD_TYPE_LABELS[payload.lead_type];
        const replyMessage = `Hi ${payload.name}, thank you for contacting us regarding your ${typeLabel.toLowerCase()}.`;
        const whatsappReplyUrl = buildWhatsAppUrl(payload.phone, replyMessage);

        const rows = [
          ["Type", typeLabel],
          ["Name", payload.name],
          ["Phone", `+91 ${payload.phone}`],
          payload.email ? ["Email", payload.email] : null,
          payload.property_title ? ["Property", payload.property_title] : null,
          payload.budget_or_requirement
            ? ["Requirement / Notes", payload.budget_or_requirement]
            : null,
          payload.sell_property_details
            ? ["Property Details", payload.sell_property_details]
            : null,
        ].filter((row): row is [string, string] => row !== null);

        const html = `
          <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;">
            <h2 style="margin:0 0 16px;color:#065f46;font-size:18px;">New ${escapeHtml(typeLabel)}</h2>
            <table style="width:100%;border-collapse:collapse;font-size:14px;color:#0f172a;">
              ${rows
                .map(
                  ([label, value]) => `
                    <tr>
                      <td style="padding:8px 12px 8px 0;color:#475569;font-weight:600;vertical-align:top;width:150px;">${escapeHtml(label)}</td>
                      <td style="padding:8px 0;color:#0f172a;vertical-align:top;">${escapeHtml(value)}</td>
                    </tr>`
                )
                .join("")}
            </table>
            ${
              whatsappReplyUrl
                ? `<div style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;">
                    <a href="${escapeHtml(whatsappReplyUrl)}" style="display:inline-block;background:#047857;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:10px 18px;border-radius:8px;">
                      Reply on WhatsApp
                    </a>
                  </div>`
                : ""
            }
          </div>
        `;

        await resend.emails.send({
          from: "onboarding@resend.dev",
          to: [recipient.trim()],
          subject: `[${typeLabel}] ${payload.name} (+91 ${payload.phone})`,
          html,
        });
      }
    } catch {
      // Swallow email errors so lead capture always succeeds.
    }

    return NextResponse.json({ ok: true, id: data?.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your request right now. Please try again." },
      { status: 500 }
    );
  }
}
