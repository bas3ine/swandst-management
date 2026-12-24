import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResourceIcon } from "@/components/resource-icon";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { asset } from "@/lib/asset";
import { RESOURCES } from "@/lib/season";

const RELIC_ICONS = ["/relics/61001.webp", "/relics/62001.webp", "/relics/63001.webp"] as const;
const RESOURCE_ICONS = [RESOURCES.rawOre.icon, RESOURCES.essence.icon, RESOURCES.blueSand.icon] as const;

const cardClass = "group rounded-2xl border border-panel-border bg-panel p-5 transition-colors hover:border-accent";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl font-bold">{t.home.title}</h1>
        <p className="mt-1 text-muted">{t.home.subtitle}</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <Link href={`/${lang}/relics`} className={cardClass}>
          <div className="mb-3 flex gap-2">
            {RELIC_ICONS.map((src) => (
              <Image key={src} src={asset(src)} alt="" width={44} height={44} unoptimized className="h-auto" />
            ))}
          </div>
          <h2 className="text-lg font-semibold group-hover:text-accent">{t.nav.relics}</h2>
          <p className="mt-1 text-sm text-muted">{t.home.relicsBody}</p>
        </Link>
        <Link href={`/${lang}/season`} className={cardClass}>
          <div className="mb-3 flex gap-2">
            {RESOURCE_ICONS.map((src) => (
              <ResourceIcon key={src} src={src} label="" size={40} />
            ))}
          </div>
          <h2 className="text-lg font-semibold group-hover:text-accent">{t.nav.season}</h2>
          <p className="mt-1 text-sm text-muted">{t.home.seasonBody}</p>
        </Link>
      </div>
    </div>
  );
}
