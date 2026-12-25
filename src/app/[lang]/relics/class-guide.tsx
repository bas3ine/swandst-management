"use client";

import { useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { useI18n } from "@/i18n/locale-context";
import {
  CLASS_GUIDES,
  CLASS_IDS,
  TIER_INFO,
  elementTier,
  statRank,
  statTier,
  type ClassId,
  type Tier,
} from "@/lib/classes";
import { ELEMENTS, ELEMENT_INFO, MAIN_STATS } from "@/lib/relics";

interface ClassGuidePanelProps {
  classes: readonly ClassId[];
  onChange: (classes: ClassId[]) => void;
}

const SHOWN_TIERS = ["S", "A", "B"] as const satisfies readonly Tier[];

function TierLabel({ tier, label }: { tier: Tier; label: string }) {
  return (
    <span
      className="inline-flex w-28 shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-bold text-black"
      style={{ background: TIER_INFO[tier].color }}
    >
      <span className="rounded-full bg-black/20 px-1.5">{tier}</span>
      {label}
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
  const { locale, t } = useI18n();
  const copy = t.relics.classGuide;
  const [expanded, setExpanded] = useState(false);

  const handleToggle = (id: ClassId) =>
    onChange(classes.includes(id) ? [] : [id]);

  const elementStats = [...new Set(classes.map((id) => CLASS_GUIDES[id].elementStat))];

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-panel-border bg-panel p-4">
      <div>
        <h2 className="font-semibold">{copy.title}</h2>
        <p className="text-xs text-muted">{copy.intro}</p>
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
              className={`flex min-h-11 flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left transition ${
                active ? "text-black" : "border-panel-border text-foreground hover:border-muted"
              }`}
              style={active ? { background: guide.color, borderColor: guide.color } : undefined}
            >
              <span className="text-sm font-semibold">
                {t.classes[id].name}
                {locale === "th" && <span className="font-normal opacity-70"> {getDictionary("en").classes[id].name}</span>}
              </span>
              <span className={`text-[11px] ${active ? "opacity-80" : "text-muted"}`}>{t.classes[id].role}</span>
            </button>
          );
        })}
      </div>

      {classes.length === 0 ? (
        <p className="rounded-xl bg-background/60 p-3 text-sm text-muted">{copy.none}</p>
      ) : (
        <>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="min-h-11 self-start rounded-full border border-panel-border px-4 text-sm text-muted hover:text-foreground lg:hidden"
        >
          {expanded ? copy.hideDetails : copy.showDetails} {expanded ? "▲" : "▼"}
        </button>
        <div className={`${expanded ? "flex" : "hidden"} flex-col gap-2 rounded-xl bg-background/60 p-3 lg:flex`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="w-28 shrink-0 text-xs text-muted">{copy.elements}</span>
            {ELEMENTS.flatMap((element) => {
              const tier = elementTier(element, classes);
              return tier === "S" || tier === "A"
                ? [
                    <Pill
                      key={element}
                      tier={tier}
                      dot={ELEMENT_INFO[element].color}
                      label={`${t.elements[element]} ${tier === "S" ? copy.primary : copy.secondary}`}
                    />,
                  ]
                : [];
            })}
            <span className="text-xs text-muted">· {elementStats.map((s) => t.elementStats[s]).join(" / ")}</span>
          </div>

          {SHOWN_TIERS.map((tier) => {
            const stats = MAIN_STATS.filter((stat) => statTier(stat, classes) === tier).toSorted(
              (a, b) => statRank(a, classes) - statRank(b, classes),
            );
            if (stats.length === 0) return null;
            return (
              <div key={tier} className="flex flex-wrap items-center gap-1.5">
                <TierLabel tier={tier} label={t.tiers[tier]} />
                {stats.map((stat) => (
                  <Pill key={stat} tier={tier} label={t.stats[stat] ?? stat} />
                ))}
              </div>
            );
          })}
          <p className="text-xs text-muted">
            <span className="mr-1 inline-block size-2 rounded-full align-middle" style={{ background: TIER_INFO.C.color }} />
            {copy.others}
          </p>

          <ul className="mt-1 flex flex-col gap-1 text-xs leading-relaxed text-muted">
            {classes.map((id) => (
              <li key={id}>
                <span className="font-semibold" style={{ color: CLASS_GUIDES[id].color }}>
                  {t.classes[id].name}
                </span>{" "}
                ({CLASS_GUIDES[id].path}): {t.classes[id].note}
              </li>
            ))}
          </ul>
        </div>
        </>
      )}
      <p className="text-[10px] text-muted">{copy.sources}</p>
    </section>
  );
}
