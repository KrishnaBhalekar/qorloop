/** Contact form: field rules shared by the browser form and the /api/contact route, so both agree. */
import { ALL_COUNTRIES } from "./countries";
import { en, type Dict } from "@/i18n/en";
import { fmt } from "@/i18n/config";

/** Reason ids; the English labels are what the team sees in the enquiry email. */
export const REASONS = [
  { id: "demo", label: "Request a demo" },
  { id: "support", label: "Technical support" },
  { id: "partnership", label: "Partnership enquiry" },
  { id: "other", label: "Other (please specify)" },
] as const;

export type ReasonId = (typeof REASONS)[number]["id"];

export type ContactInput = {
  firstName: string;
  lastName: string;
  email: string;
  country: string; // ISO code of the dial-code selection
  phone: string; // local number, without the dial code
  company: string;
  reason: ReasonId | "";
  reasonOther: string;
  message: string;
  website?: string; // honeypot: real people never fill this in
};

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const LIMITS = { name: 60, email: 120, company: 120, reasonOther: 120, message: 2000 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits → 0-9, so numbers typed on an Arabic keyboard still count. */
export function latinDigits(s: string) {
  return s.replace(/[٠-٩۰-۹]/g, (d) => String((d.charCodeAt(0) & 0xf) % 10));
}

export function phoneDigits(phone: string) {
  return latinDigits(phone).replace(/[\s\-().]/g, "");
}

/** Returns an error message per invalid field, in the language of `msg` (English by default). */
export function validateContact(v: ContactInput, msg: Dict["errors"] = en.errors): ContactErrors {
  const e: ContactErrors = {};
  const t = (s: string | undefined) => (s ?? "").trim();

  if (!t(v.firstName)) e.firstName = msg.firstNameRequired;
  else if (t(v.firstName).length > LIMITS.name) e.firstName = msg.nameTooLong;
  if (!t(v.lastName)) e.lastName = msg.lastNameRequired;
  else if (t(v.lastName).length > LIMITS.name) e.lastName = msg.nameTooLong;

  if (!t(v.email)) e.email = msg.emailRequired;
  else if (!EMAIL.test(t(v.email)) || t(v.email).length > LIMITS.email) e.email = msg.emailInvalid;

  if (!ALL_COUNTRIES.some((c) => c.iso === v.country)) e.country = msg.countryInvalid;
  const digits = phoneDigits(t(v.phone));
  if (!digits) e.phone = msg.phoneRequired;
  else if (!/^\d{6,14}$/.test(digits)) e.phone = msg.phoneInvalid;

  if (!t(v.company)) e.company = msg.companyRequired;
  else if (t(v.company).length > LIMITS.company) e.company = msg.companyTooLong;

  if (!REASONS.some((r) => r.id === v.reason)) e.reason = msg.reasonRequired;
  else if (v.reason === "other" && !t(v.reasonOther)) e.reasonOther = msg.reasonOtherRequired;
  else if (t(v.reasonOther).length > LIMITS.reasonOther) e.reasonOther = msg.reasonOtherTooLong;

  if (t(v.message).length > LIMITS.message) e.message = fmt(msg.messageTooLong, { max: LIMITS.message });

  return e;
}
