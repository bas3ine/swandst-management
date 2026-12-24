"use client";

import { use, useMemo } from "react";
import { browser } from "react-dom";
import { CLASS_IDS, statTier, type ClassId } from "@/lib/classes";
import {
  DEFAULT_FILTERS,
  ELEMENTS,
  ELEMENT_STAT_INFO,
  KINGDOMS,
  KINGDOM_INFO,
  MAIN_STATS,
  MIN_TIER_INFO,
  RARITIES,
  RARITY_INFO,
  RELIC_IDS,
  STAT_GROUP_INFO,
  matchesFilters,
  relicsOf,
  type Element,
  type Kingdom,
  type MinTier,
  type RelicFilters,
} from "@/lib/relics";
import { useStoredState } from "@/lib/use-stored-state";
import { ClassGuidePanel } from "./class-guide";
import { PhotoImportTeaser } from "./photo-import-teaser";
import { RelicCard } from "./relic-card";
import { RelicFiltersBar } from "./relic-filters";
import { RelicRecommendations } from "./relic-recommendations";
import { RelicSets } from "./relic-sets";

interface RelicPrefs {
  kingdom: Kingdom;
  filters: RelicFilters;
  classes: ClassId[];
  hideOthers: boolean;
  missingOnly: boolean;
  gameLayout: boolean;
}

const DEFAULT_PREFS: RelicPrefs = {
  kingdom: "forest",
  filters: DEFAULT_FILTERS,
  classes: [],
  hideOthers: true,
  missingOnly: false,
  gameLayout: true,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  typeof value === "string" && (options as readonly string[]).includes(value) ? (value as T) : fallback;

const parseOwned = (raw: unknown): string[] | null =>
  Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string" && RELIC_IDS.has(id)) : null;

const parseFilters = (raw: unknown): RelicFilters => {
  if (!isRecord(raw)) return DEFAULT_FILTERS;
  const elements = Array.isArray(raw.elements)
    ? raw.elements.filter((e): e is Element => (ELEMENTS as readonly unknown[]).includes(e))
    : [];
  return {
    elements,
    statGroup: oneOf(raw.statGroup, ["all", ...(Object.keys(STAT_GROUP_INFO) as (keyof typeof STAT_GROUP_INFO)[])], "all"),
    mainStat: oneOf(raw.mainStat, ["all", ...MAIN_STATS], "all"),
    elementStat: oneOf(raw.elementStat, ["all", ...(Object.keys(ELEMENT_STAT_INFO) as (keyof typeof ELEMENT_STAT_INFO)[])], "all"),
    minTier: oneOf(raw.minTier, Object.keys(MIN_TIER_INFO) as MinTier[], "all"),
  };
};

const bool = (value: unknown, fallback: boolean): boolean => (typeof value === "boolean" ? value : fallback);

const parsePrefs = (raw: unknown): RelicPrefs | null => {
  if (!isRecord(raw)) return null;
  return {
    kingdom: oneOf(raw.kingdom, KINGDOMS, DEFAULT_PREFS.kingdom),
    filters: parseFilters(raw.filters),
    classes: Array.isArray(raw.classes)
      ? CLASS_IDS.filter((id) => (raw.classes as unknown[]).includes(id))
      : DEFAULT_PREFS.classes,
    hideOthers: bool(raw.hideOthers, DEFAULT_PREFS.hideOthers),
    missingOnly: bool(raw.missingOnly, DEFAULT_PREFS.missingOnly),
    gameLayout: bool(raw.gameLayout, DEFAULT_PREFS.gameLayout),
  };
};

export function RelicPlanner() {
  use(browser("Owned relics are stored in localStorage."));

  const [ownedList, setOwnedList] = useStoredState<string[]>("sxs.relics.owned.v1", [], parseOwned);
  const [prefs, setPrefs] = useStoredState<RelicPrefs>("sxs.relics.prefs.v1", DEFAULT_PREFS, parsePrefs);
  const owned = useMemo(() => new Set(ownedList), [ownedList]);
  const ctx = useMemo(
    () => ({ owned, filters: prefs.filters, classes: prefs.classes }),
    [owned, prefs.filters, prefs.classes],
  );

  const kingdomRelics = relicsOf(prefs.kingdom);
  const ownedInKingdom = kingdomRelics.filter((r) => owned.has(r.id)).length;

  const updatePrefs = (patch: Partial<RelicPrefs>) => setPrefs((prev) => ({ ...prev, ...patch }));

  const handleToggle = (id: string) =>
    setOwnedList((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleSetMany = (ids: readonly string[], value: boolean) =>
    setOwnedList((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (value ? next.add(id) : next.delete(id)));
      return [...next];
    });

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-4">
        <ClassGuidePanel classes={prefs.classes} onChange={(classes) => updatePrefs({ classes })} />

        <RelicFiltersBar
          filters={prefs.filters}
          hasClasses={prefs.classes.length > 0}
          hideOthers={prefs.hideOthers}
          missingOnly={prefs.missingOnly}
          gameLayout={prefs.gameLayout}
          onFiltersChange={(filters) => updatePrefs({ filters })}
          onHideOthersChange={(hideOthers) => updatePrefs({ hideOthers })}
          onMissingOnlyChange={(missingOnly) => updatePrefs({ missingOnly })}
          onGameLayoutChange={(gameLayout) => updatePrefs({ gameLayout })}
          onReset={() => updatePrefs({ filters: DEFAULT_FILTERS, missingOnly: false })}
        />

        <PhotoImportTeaser />

        <section className="overflow-hidden rounded-2xl border border-[#d9d4e2] bg-[#e9e6ef] text-[#3a3546]">
          <header className="flex flex-wrap items-end justify-between gap-2 px-4 pt-4">
            <div>
              <h2 className="text-lg font-bold">
                สมุดภาพอาร์ติแฟกต์ ({ownedInKingdom}/{kingdomRelics.length})
              </h2>
              <p className="text-xs text-[#6d6879]">กดการ์ดเพื่อสลับ มี (สว่าง) / ยังไม่มี (เทา) — บันทึกอัตโนมัติในเบราว์เซอร์</p>
            </div>
            <button
              type="button"
              onClick={() => handleSetMany(kingdomRelics.map((r) => r.id), false)}
              className="text-xs text-[#6d6879] underline hover:text-[#3a3546]"
            >
              ล้างทั้งอาณาจักร
            </button>
          </header>

          {RARITIES.map((rarity) => {
            const band = kingdomRelics.filter((r) => r.rarity === rarity);
            const visible = band.filter(
              (r) =>
                (!prefs.hideOthers || matchesFilters(r, prefs.filters, prefs.classes)) &&
                (!prefs.missingOnly || !owned.has(r.id)),
            );
            const bandOwned = band.filter((r) => owned.has(r.id)).length;
            return (
              <div key={rarity} className="px-4 py-3">
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-px flex-1" style={{ background: RARITY_INFO[rarity].color }} />
                  <span className="text-sm font-semibold" style={{ color: RARITY_INFO[rarity].color }}>
                    {RARITY_INFO[rarity].th} {bandOwned}/{band.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSetMany(band.map((r) => r.id), bandOwned < band.length)}
                    className="rounded-full border border-[#cfc9da] px-2 text-[11px] text-[#6d6879] hover:bg-white"
                  >
                    {bandOwned < band.length ? "มีทั้งแถบ" : "ล้างแถบ"}
                  </button>
                  <span className="h-px flex-1" style={{ background: RARITY_INFO[rarity].color }} />
                </div>
                {visible.length === 0 ? (
                  <p className="py-2 text-center text-xs text-[#8d8899]">ไม่มี relic ที่ตรงเงื่อนไขในแถบนี้</p>
                ) : (
                  <div
                    className={`grid gap-2 ${
                      prefs.gameLayout ? "mx-auto max-w-xl grid-cols-3" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6"
                    }`}
                  >
                    {visible.map((relic) => (
                      <RelicCard
                        key={relic.id}
                        relic={relic}
                        owned={owned.has(relic.id)}
                        tier={statTier(relic.mainStat, prefs.classes)}
                        large={prefs.gameLayout}
                        onToggle={handleToggle}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <nav className="sticky bottom-0 flex gap-2 overflow-x-auto bg-[#2b2833]/95 p-2" aria-label="เลือกอาณาจักร">
            {KINGDOMS.map((kingdom) => {
              const active = kingdom === prefs.kingdom;
              return (
                <button
                  key={kingdom}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updatePrefs({ kingdom })}
                  className={`flex shrink-0 flex-col items-center rounded-full px-5 py-1 leading-tight transition ${
                    active ? "bg-[#d9e36a] text-[#2b2833]" : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <span className="text-sm font-semibold">{KINGDOM_INFO[kingdom].th}</span>
                  <span className="text-[10px] opacity-75">{KINGDOM_INFO[kingdom].collection}</span>
                </button>
              );
            })}
          </nav>
        </section>

        <RelicSets kingdom={prefs.kingdom} owned={owned} />
      </div>

      <aside className="min-w-0">
        <RelicRecommendations ctx={ctx} kingdom={prefs.kingdom} />
      </aside>
    </div>
  );
}
