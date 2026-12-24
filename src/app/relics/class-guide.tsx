import {
  CLASS_GUIDES,
  CLASS_IDS,
  CLASS_SOURCES,
  TIER_INFO,
  elementTier,
  statTier,
  type ClassId,
  type Tier,
} from "@/lib/classes";
import { ELEMENTS, ELEMENT_INFO, ELEMENT_STAT_INFO, MAIN_STATS, statLabel } from "@/lib/relics";

interface ClassGuidePanelProps {
  classes: readonly ClassId[];
  onChange: (classes: ClassId[]) => void;
}

const SHOWN_TIERS = ["S", "A", "B"] as const satisfies readonly Tier[];

function TierLabel({ tier }: { tier: Tier }) {
  return (
    <span
      className="inline-flex w-24 shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-bold text-black"
      style={{ background: TIER_INFO[tier].color }}
    >
      <span className="rounded-full bg-black/20 px-1.5">{tier}</span>
      {TIER_INFO[tier].th}
    </span>
  );
}

function Pill({ label, tier, dot }: { label: string; tier: Tier; dot?: string }) {
  const color = TIER_INFO[tier].color;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs"
      style={{ borderColor: `${color}99`, background: `${color}1f`, color }}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} aria-hidden />}
      {label}
    </span>
  );
}

export function ClassGuidePanel({ classes, onChange }: ClassGuidePanelProps) {
  const handleToggle = (id: ClassId) =>
    onChange(classes.includes(id) ? classes.filter((c) => c !== id) : [...classes, id]);

  const guides = classes.map((id) => CLASS_GUIDES[id]);
  const elementStats = [...new Set(guides.map((g) => g.elementStat))];

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-panel-border bg-panel p-4">
      <div>
        <h2 className="font-semibold">⚔️ แนวทางตามอาชีพ</h2>
        <p className="text-xs text-muted">
          เลือกได้หลายอาชีพ (เช่น ตัวหลัก + ตัวรอง) — ระบบใช้ความสำคัญสูงสุดของแต่ละสเตตัสมาจัดอันดับและใส่สีบนการ์ด
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {CLASS_IDS.map((id) => {
          const guide = CLASS_GUIDES[id];
          const active = classes.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => handleToggle(id)}
              className={`flex flex-col items-start rounded-xl border px-3 py-1.5 text-left transition ${
                active ? "text-black" : "border-panel-border text-foreground hover:border-muted"
              }`}
              style={active ? { background: guide.color, borderColor: guide.color } : undefined}
            >
              <span className="text-sm font-semibold">
                {guide.th} <span className="font-normal opacity-70">{guide.en}</span>
              </span>
              <span className={`text-[10px] ${active ? "opacity-70" : "text-muted"}`}>{guide.role}</span>
            </button>
          );
        })}
      </div>

      {classes.length === 0 ? (
        <p className="rounded-xl bg-background/60 p-3 text-sm text-muted">
          ยังไม่ได้เลือกอาชีพ — จัดอันดับแบบสมดุล (ให้น้ำหนักตามความหายากอย่างเดียว)
        </p>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl bg-background/60 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="w-24 shrink-0 text-xs text-muted">ธาตุที่ควรเก็บ</span>
            {ELEMENTS.flatMap((element) => {
              const tier = elementTier(element, classes);
              return tier === "S" || tier === "A"
                ? [
                    <Pill
                      key={element}
                      tier={tier}
                      dot={ELEMENT_INFO[element].color}
                      label={`${ELEMENT_INFO[element].th} ${tier === "S" ? "(หลัก)" : "(รอง)"}`}
                    />,
                  ]
                : [];
            })}
            <span className="text-xs text-muted">· {elementStats.map((s) => ELEMENT_STAT_INFO[s]).join(" / ")}</span>
          </div>

          {SHOWN_TIERS.map((tier) => {
            const stats = MAIN_STATS.filter((stat) => statTier(stat, classes) === tier);
            if (stats.length === 0) return null;
            return (
              <div key={tier} className="flex flex-wrap items-center gap-1.5">
                <TierLabel tier={tier} />
                {stats.map((stat) => (
                  <Pill key={stat} tier={tier} label={statLabel(stat)} />
                ))}
              </div>
            );
          })}
          <p className="text-[11px] text-muted">
            <span className="mr-1 inline-block size-2 rounded-full align-middle" style={{ background: TIER_INFO.C.color }} />
            สเตตัสอื่นนอกจากนี้ = ไม่จำเป็นสำหรับอาชีพที่เลือก
          </p>

          <ul className="mt-1 flex flex-col gap-1 text-[11px] text-muted">
            {guides.map((g) => (
              <li key={g.en}>
                <span className="font-semibold" style={{ color: g.color }}>
                  {g.th}
                </span>{" "}
                ({g.path}): {g.note}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-[10px] text-muted">{CLASS_SOURCES}</p>
    </section>
  );
}
