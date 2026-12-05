/**
 * The site's public address, for canonical links, the sitemap, social previews and email images.
 * Set SITE_URL on the host to override it (e.g. a staging domain).
 */
export const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://qorloop.com")
).replace(/\/+$/, "");

export const SITE_NAME = "Qorloop";

/** Shown when the site is shared (WhatsApp, LinkedIn, X…). 1200×630. */
export const OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630, alt: "Qorloop — All your marketplaces. One portal." };

export const CONTACT_EMAIL = "info@qorloop.com";
