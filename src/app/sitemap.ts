import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/i18n/config";
import { SITE_URL } from "@/lib/site";

/** Every page in both languages, each listing its other-language version. */
const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
  { path: "/security", priority: 0.4, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (p: string) => SITE_URL + (p === "/" ? "" : p);
  return PAGES.flatMap(({ path, priority, changeFrequency }) => {
    const languages = Object.fromEntries(LOCALES.map((l) => [l, abs(localePath(l, path))]));
    return LOCALES.map((l) => ({
      url: abs(localePath(l, path)),
      lastModified: new Date(),
      changeFrequency,
      priority,
      alternates: { languages },
    }));
  });
}
