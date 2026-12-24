export const LOCALES = ["th", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "th";
export const LOCALE_STORAGE_KEY = "sxs.lang";

export const hasLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value);
