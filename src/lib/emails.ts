/**
 * Emails sent by /api/contact: the enquiry for the Qorloop team (always English), and the automatic
 * acknowledgement for the person who wrote in (in the language they used on the site). Plain tables
 * and inline styles, because email clients (Outlook, Gmail) ignore most modern CSS.
 */
import type { ContactInput, ReasonId } from "./contact";
import type { Locale } from "@/i18n/config";

const C = { teal: "#004145", mint: "#6df9ba", forest: "#0b6b45", ink: "#14201b", muted: "#4b5a53", line: "#e3e8e5", bg: "#f2f5f4" };
const FONTS: Record<Locale, string> = {
  en: "'Manrope','Segoe UI',Helvetica,Arial,sans-serif",
  ar: "'IBM Plex Sans Arabic','Segoe UI',Tahoma,Arial,sans-serif",
};

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type AckCopy = { subject: string; heading: string; body: string };

/** Everything the acknowledgement says, per language; the opening line depends on the reason for contact. */
const ACK: Record<
  Locale,
  {
    reasons: Record<ReasonId, AckCopy & { label: string }>;
    received: string;
    copy: string;
    labels: { reason: string; company: string; phone: string; message: string };
    regards: string;
    team: string;
    why: string;
    reply: string;
    builtIn: string;
    builtFor: string;
    preheader: string;
    greeting: (heading: string, name: string) => string;
  }
> = {
  en: {
    reasons: {
      demo: {
        label: "Request a demo",
        subject: "We've received your demo request",
        heading: "Thanks for requesting a demo",
        body: "We'll get in touch to find a time that suits you, then walk you through Qorloop with your marketplaces and your ERP in mind.",
      },
      support: {
        label: "Technical support",
        subject: "We've received your support request",
        heading: "We're on it",
        body: "Thanks for letting us know. Our team will look into your request and get back to you. If you have anything to add, such as screenshots or order numbers, just reply to this email.",
      },
      partnership: {
        label: "Partnership enquiry",
        subject: "Thanks for your partnership enquiry",
        heading: "Thanks for your interest in partnering with Qorloop",
        body: "We've received your enquiry. Our team will review it and get in touch to talk about next steps.",
      },
      other: {
        label: "Other",
        subject: "We've received your message",
        heading: "Thanks for getting in touch",
        body: "We've received your message. The Qorloop team reviews every enquiry personally and will get back to you.",
      },
    },
    received: "MESSAGE RECEIVED",
    copy: "Here's a copy of what you sent us:",
    labels: { reason: "Reason", company: "Company", phone: "Phone", message: "Message" },
    regards: "Best regards,",
    team: "The Qorloop team",
    why: "You're receiving this because you contacted Qorloop through our website.",
    reply: "Need to add something? Just reply to this email.",
    builtIn: "Built in Qatar",
    builtFor: "for restaurants, grocery and retail stores",
    preheader: "Here's a copy of your message.",
    greeting: (heading, name) => `${heading}, ${name}.`,
  },
  ar: {
    reasons: {
      demo: {
        label: "طلب عرض توضيحي",
        subject: "استلمنا طلبك لعرض توضيحي",
        heading: "شكرًا لطلبك عرضًا توضيحيًا",
        body: "سنتواصل معك لتحديد موعد يناسبك، ثم نأخذك في جولة على Qorloop مع مراعاة منصاتك ونظام ERP لديك.",
      },
      support: {
        label: "الدعم الفني",
        subject: "استلمنا طلب الدعم الخاص بك",
        heading: "نحن نتابع طلبك",
        body: "شكرًا لإبلاغنا. سيراجع فريقنا طلبك ويعود إليك. إن كان لديك ما تضيفه، مثل لقطات الشاشة أو أرقام الطلبات، فما عليك سوى الرد على هذه الرسالة.",
      },
      partnership: {
        label: "استفسار عن شراكة",
        subject: "شكرًا لاستفسارك عن الشراكة",
        heading: "شكرًا لاهتمامك بالشراكة مع Qorloop",
        body: "استلمنا استفسارك. سيراجعه فريقنا ويتواصل معك لمناقشة الخطوات التالية.",
      },
      other: {
        label: "أخرى",
        subject: "استلمنا رسالتك",
        heading: "شكرًا لتواصلك معنا",
        body: "استلمنا رسالتك. يراجع فريق Qorloop كل استفسار بنفسه وسيعود إليك.",
      },
    },
    received: "تم استلام رسالتك",
    copy: "إليك نسخة مما أرسلته إلينا:",
    labels: { reason: "السبب", company: "الشركة", phone: "الهاتف", message: "الرسالة" },
    regards: "مع أطيب التحيات،",
    team: "فريق Qorloop",
    why: "تصلك هذه الرسالة لأنك تواصلت مع Qorloop عبر موقعنا الإلكتروني.",
    reply: "هل تريد إضافة شيء؟ ما عليك سوى الرد على هذه الرسالة.",
    builtIn: "صُنع في قطر",
    builtFor: "للمطاعم ومحلات البقالة ومتاجر التجزئة",
    preheader: "إليك نسخة من رسالتك.",
    greeting: (heading, name) => `${heading}، ${name}.`,
  },
};

export type EnquiryDetails = { name: string; phone: string; reason: string };

/** A row of the details table; `ltr` keeps phone numbers and emails reading left to right in Arabic. */
type Row = [label: string, value: string, ltr?: boolean];

function layout(locale: Locale, { logoUrl, preheader, content, footer }: { logoUrl: string; preheader: string; content: string; footer: string }) {
  const font = FONTS[locale];
  const dir = locale === "ar" ? "rtl" : "ltr";
  const align = locale === "ar" ? "right" : "left";
  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>Qorloop</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg}">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-radius:16px;overflow:hidden;background:#ffffff">
    <tr><td align="${align}" style="background:${C.teal};padding:28px 36px">
      <img src="${logoUrl}" width="180" height="50" alt="Qorloop" style="display:inline-block;border:0;width:180px;height:auto;color:#ffffff;font:700 22px ${FONTS.en}">
    </td></tr>
    <tr><td style="height:4px;background:${C.mint};font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td style="padding:36px 36px 32px;font-family:${font};color:${C.ink};text-align:${align}">
${content}
    </td></tr>
  </table>
  <table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
    <tr><td style="padding:20px 36px;font-family:${font};font-size:12px;line-height:18px;color:${C.muted};text-align:center">
${footer}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

function detailsTable(locale: Locale, rows: Row[]) {
  const align = locale === "ar" ? "right" : "left";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${C.line};border-radius:12px;border-collapse:separate">
${rows
  .map(([k, v, ltr], i) => {
    const top = i ? `border-top:1px solid ${C.line};` : "";
    const value = ltr ? `<span dir="ltr">${esc(v)}</span>` : esc(v);
    return `<tr><td style="padding:12px 16px;${top}font-size:13px;color:${C.muted};vertical-align:top;white-space:nowrap;width:110px;text-align:${align}">${esc(k)}</td><td style="padding:12px 16px;${top}font-size:14px;line-height:21px;color:${C.ink};white-space:pre-wrap;word-break:break-word;text-align:${align}">${value}</td></tr>`;
  })
  .join("\n")}
</table>`;
}

/** Automatic reply to the visitor, in their language and worded for the reason they picked. */
export function acknowledgementEmail(input: ContactInput, d: EnquiryDetails, logoUrl: string, locale: Locale) {
  const L = ACK[locale];
  const a = L.reasons[input.reason as ReasonId];
  const reason = input.reason === "other" ? `${a.label}: ${input.reasonOther}` : a.label;
  const rows: Row[] = [
    [L.labels.reason, reason],
    [L.labels.company, input.company],
    [L.labels.phone, d.phone, true],
  ];
  if (input.message) rows.push([L.labels.message, input.message]);
  const heading = L.greeting(a.heading, input.firstName);

  const content = `      <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:${locale === "ar" ? "0" : "1.5px"};color:${C.forest}">${esc(L.received)}</p>
      <h1 style="margin:0 0 18px;font-size:24px;line-height:34px;font-weight:800;color:${C.teal}">${esc(heading)}</h1>
      <p style="margin:0 0 14px;font-size:15px;line-height:25px">${esc(a.body)}</p>
      <p style="margin:0 0 26px;font-size:15px;line-height:25px">${esc(L.copy)}</p>
${detailsTable(locale, rows)}
      <p style="margin:26px 0 0;font-size:15px;line-height:25px">${esc(L.regards)}<br><strong style="color:${C.teal}">${esc(L.team)}</strong></p>`;

  const footer = `${esc(L.why)}<br>
      ${esc(L.reply)}<br><br>
      <strong style="color:${C.teal}">Qorloop</strong> · ${esc(L.builtIn)} ${esc(L.builtFor)}`;

  return {
    subject: `${a.subject} | Qorloop`,
    html: layout(locale, { logoUrl, preheader: `${a.heading}. ${L.preheader}`, content, footer }),
    text: [heading, "", a.body, "", L.copy, ...rows.map(([k, v]) => `${k}: ${v}`), "", L.regards, L.team].join("\n"),
  };
}

/** The enquiry itself, for the Qorloop team (in English). Reply-to is the visitor. */
export function teamEmail(input: ContactInput, d: EnquiryDetails, logoUrl: string, locale: Locale) {
  const rows: Row[] = [
    ["Name", d.name],
    ["Work email", input.email],
    ["Phone", d.phone],
    ["Company", input.company],
    ["Reason", d.reason],
    ["Message", input.message || "—"],
  ];
  if (locale !== "en") rows.push(["Site language", locale === "ar" ? "Arabic" : locale]);
  const content = `      <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1.5px;color:${C.forest}">NEW WEBSITE ENQUIRY</p>
      <h1 style="margin:0 0 24px;font-size:22px;line-height:30px;font-weight:800;color:${C.teal}">${esc(d.reason)}</h1>
${detailsTable("en", rows)}
      <p style="margin:22px 0 0;font-size:13px;line-height:20px;color:${C.muted}">Reply to this email to answer ${esc(input.firstName)} directly.</p>`;
  return {
    subject: `${d.reason} — ${d.name}, ${input.company}`,
    html: layout("en", { logoUrl, preheader: `${d.name} from ${input.company}`, content, footer: "Sent from the contact form on the Qorloop website." }),
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}
