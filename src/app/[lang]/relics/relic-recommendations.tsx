"use client";

import { RelicIcon } from "@/components/relic-icon";
import { useI18n } from "@/i18n/locale-context";
import {
  BANNERS,
  ELEMENT_INFO,
  KINGDOMS,
  formatPercent,
  planAreas,
  planBanner,
  planElemental,
  type AreaPlan,
  type Kingdom,
  type PullPlan,
  type ValueContext,
} from "@/lib/relics";
import { toRoman } from "@/lib/roman";

interface RelicRecommendationsProps {
  ctx: ValueContext;
  kingdom: Kingdom;
}

const atLeastOne = (chance: number, tries: number): number => 1 - (1 - chance) ** tries;

const isOwnedIn = (plan: AreaPlan, id: string): boolean => !plan.missing.some((r) => r.id === id);

function AreaRow({ plan, rank, showKingdom }: { plan: AreaPlan; rank: number; showKingdom: boolean }) {
  const { t } = useI18n();
  const copy = t.relics.recs;
  const done = plan.missing.length === 0;
  return (
    <li className={`flex items-center gap-3 rounded-xl px-3 py-2 ${done ? "opacity-50" : "bg-background/60"}`}>
      <span className="w-6 text-center text-sm font-bold text-muted">{done ? "✓" : rank}</span>
      <div className="w-24 shrink-0 text-sm">
        <div className="font-semibold">{t.relics.card.zone(toRoman(plan.area))}</div>
        {showKingdom && <div className="text-xs text-muted">{t.kingdoms[plan.kingdom].short}</div>}
      </div>
      <div className="flex gap-1">
        {plan.relics.map((relic) => (
          <RelicIcon key={relic.id} relic={relic} size={34} owned={isOwnedIn(plan, relic.id)} />
        ))}
      </div>
      <div className="ml-auto text-right text-xs">
        {done ? (
          <span className="text-muted">{copy.done}</span>
        ) : plan.wantedMissing.length === 0 ? (
          <span className="text-muted">{copy.missingFiltered(plan.missing.length)}</span>
        ) : (
          <>
            <div className="font-semibold text-accent">{formatPercent(atLeastOne(plan.newChancePerFruit, 100), 1)} {copy.per100}</div>
            <div className="text-muted">{copy.missingValue(plan.missing.length, (plan.valuePerFruit * 1000).toFixed(1))}</div>
          </>
        )}
      </div>
    </li>
  );
}

function PullRow({ plan, best }: { plan: PullPlan; best: boolean }) {
  const { t } = useI18n();
  return (
    <li className={`flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm ${best ? "bg-accent/15" : ""}`}>
      <span className="flex items-center gap-2">
        {plan.element && (
          <span className="size-2.5 rounded-full" style={{ background: ELEMENT_INFO[plan.element].color }} aria-hidden />
        )}
        {t.kingdoms[plan.kingdom].short}
        {plan.element && ` · ${t.elements[plan.element]}`}
        {best && <span className="rounded bg-accent px-1.5 text-[11px] font-bold text-black">{t.relics.recs.recommended}</span>}
      </span>
      <span className="text-right text-xs">
        <span className="font-semibold">{formatPercent(atLeastOne(plan.newChancePerPull, 10), 1)}</span>
        <span className="text-muted"> {t.relics.recs.newPer10}</span>
      </span>
    </li>
  );
}

export function RelicRecommendations({ ctx, kingdom }: RelicRecommendationsProps) {
  const { t } = useI18n();
  const copy = t.relics.recs;
  const kingdomAreas = planAreas(kingdom, ctx);
  const allAreas = KINGDOMS.flatMap((k) => planAreas(k, ctx))
    .filter((plan) => plan.valuePerFruit > 0)
    .sort((a, b) => b.valuePerFruit - a.valuePerFruit)
    .slice(0, 5);
  const elemental = planElemental(ctx).slice(0, 5);
  const openAreas = kingdomAreas.filter((plan) => plan.missing.length > 0);

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl border border-panel-border bg-panel p-4">
        <h2 className="font-semibold">{copy.fruitTitle}</h2>
        <p className="mb-3 text-xs text-muted">{copy.fruitHint}</p>
        {allAreas.length === 0 ? (
          <p className="text-sm text-muted">{copy.noneLeft}</p>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {allAreas.map((plan, i) => (
              <AreaRow key={`${plan.kingdom}-${plan.area}`} plan={plan} rank={i + 1} showKingdom />
            ))}
          </ol>
        )}
      </section>

      <section className="rounded-2xl border border-panel-border bg-panel p-4">
        <h2 className="font-semibold">{copy.cardsTitle}</h2>
        <p className="mb-3 text-xs text-muted">{copy.cardsHint}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {BANNERS.map((banner) => {
            const plans = planBanner(banner, ctx);
            return (
              <div key={banner.id} className="rounded-xl border border-panel-border p-2">
                <div className="mb-1 flex items-center justify-between px-1">
                  <span className="font-semibold" style={{ color: banner.color }}>
                    {t.banners[banner.id].name}
                  </span>
                  <span className="text-[11px] text-muted">{t.banners[banner.id].pity}</span>
                </div>
                <ul>
                  {plans.map((plan, i) => (
                    <PullRow key={plan.kingdom} plan={plan} best={i === 0 && plan.valuePerPull > 0} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="mt-3 rounded-xl border border-panel-border p-2">
          <div className="mb-1 px-1 font-semibold">{copy.elementalTitle}</div>
          <ul>
            {elemental.map((plan, i) => (
              <PullRow key={`${plan.kingdom}-${plan.element}`} plan={plan} best={i === 0 && plan.valuePerPull > 0} />
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-panel-border bg-panel p-4">
        <h2 className="mb-2 font-semibold">{copy.allZones(t.kingdoms[kingdom].name)}</h2>
        <ol className="flex flex-col gap-1.5">
          {kingdomAreas.map((plan) => (
            <AreaRow key={plan.area} plan={plan} rank={openAreas.indexOf(plan) + 1} showKingdom={false} />
          ))}
        </ol>
      </section>
    </div>
  );
}
