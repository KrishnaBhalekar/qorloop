import { ar } from "./ar";
import { en, type Dict } from "./en";
import type { Locale } from "./config";

export type { Dict };
export const DICTIONARIES: Record<Locale, Dict> = { en, ar };
export const getDictionary = (locale: Locale) => DICTIONARIES[locale];
