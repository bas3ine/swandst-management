import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { RelicPlanner } from "./relic-planner";

export async function generateMetadata({ params }: PageProps<"/[lang]/relics">): Promise<Metadata> {
  const { lang } = await params;
  return hasLocale(lang) ? { title: getDictionary(lang).meta.relicsTitle } : {};
}

export default async function RelicsPage({ params }: PageProps<"/[lang]/relics">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">{t.nav.relics}</h1>
        <p className="text-sm text-muted">{t.relics.intro}</p>
      </div>
      <Suspense fallback={<p className="rounded-2xl border border-panel-border bg-panel p-6 text-muted">{t.relics.loading}</p>}>
        <RelicPlanner />
      </Suspense>
    </div>
  );
}
