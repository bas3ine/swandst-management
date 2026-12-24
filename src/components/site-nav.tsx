"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "หน้าแรก" },
  { href: "/relics", label: "คลัง Relic" },
  { href: "/season", label: "คำนวณดาวปฐมภูมิ" },
] as const;

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-panel-border bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-3">
        <span className="mr-3 shrink-0 font-semibold text-accent">SxS Manager</span>
        {LINKS.map(({ href, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition-colors ${
                active ? "bg-accent font-semibold text-black" : "text-muted hover:bg-panel hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
