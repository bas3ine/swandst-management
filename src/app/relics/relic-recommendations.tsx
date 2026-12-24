import { RelicIcon } from "@/components/relic-icon";
import {
  BANNERS,
  ELEMENT_INFO,
  KINGDOMS,
  KINGDOM_INFO,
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

const kingdomShort = (kingdom: Kingdom): string => KINGDOM_INFO[kingdom].th.replace("อาณาจักร", "");

const isOwnedIn = (plan: AreaPlan, id: string): boolean => !plan.missing.some((r) => r.id === id);

function AreaRow({ plan, rank, showKingdom }: { plan: AreaPlan; rank: number; showKingdom: boolean }) {
  const done = plan.missing.length === 0;
  return (
    <li className={`flex items-center gap-3 rounded-xl px-3 py-2 ${done ? "opacity-50" : "bg-background/60"}`}>
      <span className="w-6 text-center text-sm font-bold text-muted">{done ? "✓" : rank}</span>
      <div className="w-24 shrink-0 text-sm">
        <div className="font-semibold">โซน {toRoman(plan.area)}</div>
        {showKingdom && <div className="text-xs text-muted">{kingdomShort(plan.kingdom)}</div>}
      </div>
      <div className="flex gap-1">
        {plan.relics.map((relic) => (
          <RelicIcon key={relic.id} relic={relic} size={34} owned={isOwnedIn(plan, relic.id)} />
        ))}
      </div>
      <div className="ml-auto text-right text-xs">
        {done ? (
          <span className="text-muted">ครบแล้ว</span>
        ) : plan.wantedMissing.length === 0 ? (
          <span className="text-muted">ขาด {plan.missing.length} (ไม่ตรงตัวกรอง)</span>
        ) : (
          <>
            <div className="font-semibold text-accent">{formatPercent(atLeastOne(plan.newChancePerFruit, 100), 1)} / 100 ผล</div>
            <div className="text-muted">
              ขาด {plan.missing.length} · ค่าคุ้ม {(plan.valuePerFruit * 1000).toFixed(1)}
            </div>
          </>
        )}
      </div>
    </li>
  );
}

function PullRow({ plan, best }: { plan: PullPlan; best: boolean }) {
  return (
    <li className={`flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-sm ${best ? "bg-accent/15" : ""}`}>
      <span className="flex items-center gap-2">
        {plan.element && (
          <span className="size-2.5 rounded-full" style={{ background: ELEMENT_INFO[plan.element].color }} aria-hidden />
        )}
        {kingdomShort(plan.kingdom)}
        {plan.element && ` · ${ELEMENT_INFO[plan.element].th}`}
        {best && <span className="rounded bg-accent px-1.5 text-[10px] font-bold text-black">แนะนำ</span>}
      </span>
      <span className="text-right text-xs">
        <span className="font-semibold">{formatPercent(atLeastOne(plan.newChancePerPull, 10), 1)}</span>
        <span className="text-muted"> ได้ของใหม่ / 10 ครั้ง</span>
      </span>
    </li>
  );
}

export function RelicRecommendations({ ctx, kingdom }: RelicRecommendationsProps) {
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
        <h2 className="font-semibold">🍎 ผลไม้โชคชะตา: โซนที่คุ้มสุด (ทุกอาณาจักร)</h2>
        <p className="mb-3 text-xs text-muted">
          โอกาสได้ relic ใหม่ที่ตรงตัวกรองอย่างน้อย 1 ชิ้นจากผลไม้ 100 ผล ต้องเปิดรูปปั้นเทพีของโซนนั้นแล้ว (เรต: แรร์ 1.6%, อีพิก
          0.5%, เลเจนด์ 0.15%, มิธิกสุ่มทั้งอาณาจักร 0.03% ต่อผล)
        </p>
        {allAreas.length === 0 ? (
          <p className="text-sm text-muted">ไม่มีโซนไหนเหลือ relic ที่ตรงตัวกรองแล้ว 🎉</p>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {allAreas.map((plan, i) => (
              <AreaRow key={`${plan.kingdom}-${plan.area}`} plan={plan} rank={i + 1} showKingdom />
            ))}
          </ol>
        )}
      </section>

      <section className="rounded-2xl border border-panel-border bg-panel p-4">
        <h2 className="font-semibold">🃏 เปิดการ์ดที่ไหนคุ้มสุด</h2>
        <p className="mb-3 text-xs text-muted">
          การ์ดแต่ละสีใช้แทนกันไม่ได้ เลยจัดอันดับอาณาจักรแยกตามสี (นับเฉพาะ relic ชิ้นเต็ม ส่วนที่เหลือเป็นเศษ)
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {BANNERS.map((banner) => {
            const plans = planBanner(banner, ctx);
            return (
              <div key={banner.id} className="rounded-xl border border-panel-border p-2">
                <div className="mb-1 flex items-center justify-between px-1">
                  <span className="font-semibold" style={{ color: banner.color }}>
                    {banner.th}
                  </span>
                  <span className="text-[10px] text-muted">{banner.pity}</span>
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
          <div className="mb-1 px-1 font-semibold">การ์ดธาตุ (อีพิก 85% · เลเจนด์ 12% · มิธิก 3%) — 5 อันดับแรก</div>
          <ul>
            {elemental.map((plan, i) => (
              <PullRow key={`${plan.kingdom}-${plan.element}`} plan={plan} best={i === 0 && plan.valuePerPull > 0} />
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-panel-border bg-panel p-4">
        <h2 className="mb-2 font-semibold">ทุกโซนของ{KINGDOM_INFO[kingdom].th}</h2>
        <ol className="flex flex-col gap-1.5">
          {kingdomAreas.map((plan) => (
            <AreaRow key={plan.area} plan={plan} rank={openAreas.indexOf(plan) + 1} showKingdom={false} />
          ))}
        </ol>
      </section>
    </div>
  );
}
