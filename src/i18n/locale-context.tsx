"use client";

import { createContext, use, type ReactNode } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { getDictionary } from "./dictionaries";
import type { Dictionary } from "./th";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export const useI18n = (): { locale: Locale; t: Dictionary } => {
  const locale = use(LocaleContext);
  return { locale, t: getDictionary(locale) };
};
