import { NextResponse } from "next/server";
import { ALL_COUNTRIES } from "@/lib/countries";
import { REASONS, phoneDigits, validateContact, type ContactInput } from "@/lib/contact";
import { acknowledgementEmail, teamEmail } from "@/lib/emails";
import { getDictionary } from "@/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";

/*
 * POST /api/contact — sends the enquiry to the team inbox through Resend, then an automatic
 * acknowledgement to the visitor.
 * Env (see .env.example): RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, SITE_URL (optional).
 */

export const runtime = "nodejs";

// Light per-instance rate limit: 5 messages per IP per 10 minutes. Serverless instances don't share
// memory, so this only slows down bursts; the honeypot below catches most bots.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

/** Public address of the site, for the logo in emails (email clients can't load relative images). */
function siteUrl(req: Request) {
  const explicit = process.env.SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return new URL(req.url).origin;
}

async function sendEmail(key: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

export async function POST(req: Request) {
  let body: Partial<ContactInput> & { locale?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const input: ContactInput = {
    firstName: String(body.firstName ?? "").trim(),
    lastName: String(body.lastName ?? "").trim(),
    email: String(body.email ?? "").trim(),
    country: String(body.country ?? ""),
    phone: String(body.phone ?? "").trim(),
    company: String(body.company ?? "").trim(),
    reason: String(body.reason ?? "") as ContactInput["reason"],
    reasonOther: String(body.reasonOther ?? "").trim(),
    message: String(body.message ?? "").trim(),
    website: String(body.website ?? ""),
  };

  // the language the visitor used on the site: field errors and their acknowledgement come back in it
  const locale = isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;

  // Honeypot filled in → almost certainly a bot. Pretend it worked, send nothing.
  if (input.website) return NextResponse.json({ ok: true });

  const errors = validateContact(input, getDictionary(locale).errors);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Please check the form.", errors }, { status: 422 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const key = process.env.RESEND_API_KEY;
  // one or more team addresses, comma-separated; the first one receives customers' replies
  const team = (process.env.CONTACT_TO_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const from = process.env.CONTACT_FROM_EMAIL || "Qorloop Website <onboarding@resend.dev>";
  if (!key || !team.length) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return NextResponse.json({ error: "Messages can't be sent right now. Please try again later." }, { status: 500 });
  }

  const country = ALL_COUNTRIES.find((c) => c.iso === input.country)!;
  const details = {
    name: `${input.firstName} ${input.lastName}`,
    phone: `${country.dial} ${phoneDigits(input.phone)}`,
    reason: input.reason === "other" ? `Other: ${input.reasonOther}` : REASONS.find((r) => r.id === input.reason)!.label,
  };
  const logoUrl = `${siteUrl(req)}/email/qorloop-logo.png`;

  // 1. The enquiry for the team: one email per address, so one refused address doesn't block the
  //    others. If none got through the visitor must know, so this decides the response.
  const enquiry = teamEmail(input, details, logoUrl, locale);
  const sent = await Promise.allSettled(
    team.map((addr) => sendEmail(key, { from, to: [addr], reply_to: input.email, ...enquiry })),
  );
  sent.forEach((r, i) => r.status === "rejected" && console.error(`[contact] team email to ${team[i]} failed`, r.reason));
  if (!sent.some((r) => r.status === "fulfilled")) {
    return NextResponse.json({ error: "We couldn't send your message. Please try again." }, { status: 502 });
  }

  // 2. Automatic acknowledgement for the visitor; replies go to the team inbox. The enquiry has
  //    already reached the team, so a failure here is only logged.
  const ack = acknowledgementEmail(input, details, logoUrl, locale);
  try {
    await sendEmail(key, { from, to: [input.email], reply_to: team[0], ...ack });
  } catch (err) {
    console.error("[contact] acknowledgement email failed", err);
  }

  return NextResponse.json({ ok: true });
}
