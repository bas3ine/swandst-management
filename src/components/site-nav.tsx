"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_STORAGE_KEY, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/locale-context";

const SECTIONS = ["", "/relics", "/season"] as const;
type Section = (typeof SECTIONS)[number];

const otherLocale = (locale: Locale): Locale => {
  switch (locale) {
    case "th":
      return "en";
    case "en":
      return "th";
    default: {
      const exhaustive: never = locale;
      return exhaustive;
    }
  }
};

const rememberLocale = (locale: Locale) => {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be unavailable (private mode); the URL still carries the language.
  }
};

export function SiteNav() {
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const rest = pathname.replace(/^\/[^/]+/, "").replace(/\/$/, "");
  const target = otherLocale(locale);

  const labels: Record<Section, string> = { "": t.nav.home, "/relics": t.nav.relics, "/season": t.nav.season };

  return (
    <header className="z-20 border-b md:sticky md:top-0 border-panel-border bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-3">
        <span className="mr-3 shrink-0 font-semibold text-accent">SxS Manager</span>
        {SECTIONS.map((section) => {
          const active = section === "" ? rest === "" : rest.startsWith(section);
          return (
            <Link
              key={section}
              href={`/${locale}${section}`}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm transition-colors md:min-h-9 ${
                active ? "bg-accent font-semibold text-black" : "text-muted hover:bg-panel hover:text-foreground"
              }`}
            >
              {labels[section]}
            </Link>
          );
        })}
        <Link
          href={`/${target}${rest}`}
          hrefLang={target}
          aria-label={t.nav.switchLabel}
          title={t.nav.switchLabel}
          onClick={() => rememberLocale(target)}
          className="ml-auto flex min-h-11 shrink-0 items-center rounded-full border border-panel-border px-3 text-xs md:min-h-9 font-semibold text-muted transition-colors hover:border-accent hover:text-foreground"
        >
          🌐 {t.nav.switchText}
        </Link>
      </nav>
    </header>
  );
}
