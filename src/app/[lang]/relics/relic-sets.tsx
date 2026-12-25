"use client";

import { RelicIcon } from "@/components/relic-icon";
import { useI18n } from "@/i18n/locale-context";
import { ELEMENT_INFO, RELICS, RELIC_SETS, setProgress, type Kingdom, type Relic } from "@/lib/relics";

interface RelicSetsProps {
  kingdom: Kingdom;
  owned: ReadonlySet<string>;
}

const relicById = new Map<string, Relic>(RELICS.map((r) => [r.id, r]));

export function RelicSets({ kingdom, owned }: RelicSetsProps) {
  const { t } = useI18n();
  const copy = t.relics.sets;
  const sets = Object.values(RELIC_SETS)
    .filter((set) => set.members.some((id) => relicById.get(id)?.kingdom === kingdom))
    .map((set) => setProgress(set, owned))
    .sort((a, b) => b.owned / b.tracked - a.owned / a.tracked);

  return (
    <section className="rounded-2xl border border-panel-border bg-panel p-4">
      <h2 className="font-semibold">{copy.title}</h2>
      <p className="mb-3 text-xs text-muted">{copy.hint}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {sets.map(({ set, owned: count, tracked, complete }) => {
          const members = set.members.flatMap((id) => relicById.get(id) ?? []);
          const element = members[0] ? ELEMENT_INFO[members[0].element] : null;
          return (
            <li
              key={set.id}
              className={`rounded-xl border p-2 ${complete ? "border-accent/60 bg-accent/5" : "border-panel-border"}`}
            >
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-1.5 font-medium">
                  {element && <span className="size-2.5 rounded-full" style={{ background: element.color }} aria-hidden />}
                  {set.name}
                </span>
                <span className={complete ? "font-semibold text-accent" : "text-muted"}>
                  {count}/{tracked}
                </span>
              </div>
              <div className="mt-1 flex gap-1">
                {members.map((relic) => (
                  <RelicIcon key={relic.id} relic={relic} size={36} owned={owned.has(relic.id)} />
                ))}
              </div>
              {set.externalNames.length > 0 && (
                <p className="mt-1 text-[11px] text-muted">{copy.external(set.externalNames.length)}</p>
              )}
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {set.bonuses
                  .map((b, i) => `${copy.bonusTiers[i] ?? copy.tier(i + 1)}: ${t.stats[b.stat] ?? b.stat} ${b.value === null ? "?" : `+${b.value}%`}`)
                  .join(" · ")}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
