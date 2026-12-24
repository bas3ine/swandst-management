import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SeasonPlanner } from "./season-planner";

export async function generateMetadata({ params }: PageProps<"/[lang]/season">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).meta.seasonTitle } : {};
}

export default async function SeasonPage({ params }: PageProps<"/[lang]/season">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t.nav.season}</h1>
        <p className="text-sm text-muted">{t.season.intro}</p>
      </div>
      <Suspense fallback={<p className="rounded-2xl border border-panel-border bg-panel p-6 text-muted">{t.season.loading}</p>}>
        <SeasonPlanner />
      </Suspense>
    </div>
  );
}
