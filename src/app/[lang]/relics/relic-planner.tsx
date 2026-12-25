"use client";

import { use, useMemo } from "react";
import { browser } from "react-dom";
import { CLASS_IDS, statTier, type ClassId } from "@/lib/classes";
import { useI18n } from "@/i18n/locale-context";
import {
  DEFAULT_FILTERS,
  ELEMENTS,
  ELEMENT_STATS,
  KINGDOMS,
  MAIN_STATS,
  MIN_TIERS,
  RARITIES,
  RARITY_INFO,
  REC_MODES,
  RELIC_IDS,
  STAT_GROUPS,
  matchesFilters,
  relicsOf,
  statsInGroup,
  type Element,
  type Kingdom,
  type Rarity,
  type RecMode,
  type RelicFilters,
  type StatGroup,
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
  recMode: RecMode;
}

const DEFAULT_PREFS: RelicPrefs = {
  kingdom: "forest",
  filters: DEFAULT_FILTERS,
  classes: [],
  hideOthers: true,
  missingOnly: false,
  gameLayout: true,
  recMode: "priority",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  typeof value === "string" && (options as readonly string[]).includes(value) ? (value as T) : fallback;

const parseOwned = (raw: unknown): string[] | null =>
  Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string" && RELIC_IDS.has(id)) : null;

const isMainStat = (value: unknown): value is string => typeof value === "string" && MAIN_STATS.includes(value);

/** Reads `mainStats`, or the single `mainStat` / `statGroup` saved by earlier versions. */
const parseMainStats = (raw: Record<string, unknown>): string[] => {
  if (Array.isArray(raw.mainStats)) return MAIN_STATS.filter((stat) => (raw.mainStats as unknown[]).includes(stat));
  if (isMainStat(raw.mainStat)) return [raw.mainStat];
  const group = oneOf<StatGroup | "all">(raw.statGroup, ["all", ...STAT_GROUPS], "all");
  return group === "all" ? [] : statsInGroup(group);
};

const parseFilters = (raw: unknown): RelicFilters => {
  if (!isRecord(raw)) return DEFAULT_FILTERS;
  const elements = Array.isArray(raw.elements)
    ? raw.elements.filter((e): e is Element => (ELEMENTS as readonly unknown[]).includes(e))
    : [];
  return {
    elements,
    mainStats: parseMainStats(raw),
    elementStat: oneOf(raw.elementStat, ["all", ...ELEMENT_STATS], "all"),
    minTier: oneOf(raw.minTier, MIN_TIERS, "all"),
  };
};

const bool = (value: unknown, fallback: boolean): boolean => (typeof value === "boolean" ? value : fallback);

const parsePrefs = (raw: unknown): RelicPrefs | null => {
  if (!isRecord(raw)) return null;
  return {
    kingdom: oneOf(raw.kingdom, KINGDOMS, DEFAULT_PREFS.kingdom),
    filters: parseFilters(raw.filters),
    classes: Array.isArray(raw.classes)
      ? CLASS_IDS.filter((id) => (raw.classes as unknown[]).includes(id)).slice(0, 1)
      : DEFAULT_PREFS.classes,
    hideOthers: bool(raw.hideOthers, DEFAULT_PREFS.hideOthers),
    missingOnly: bool(raw.missingOnly, DEFAULT_PREFS.missingOnly),
    gameLayout: bool(raw.gameLayout, DEFAULT_PREFS.gameLayout),
    recMode: oneOf(raw.recMode, REC_MODES, DEFAULT_PREFS.recMode),
  };
};

export function RelicPlanner() {
  use(browser("Owned relics are stored in localStorage."));
  const { t } = useI18n();
  const gallery = t.relics.gallery;

  const [ownedList, setOwnedList] = useStoredState<string[]>("sxs.relics.owned.v1", [], parseOwned);
  const [prefs, setPrefs] = useStoredState<RelicPrefs>("sxs.relics.prefs.v1", DEFAULT_PREFS, parsePrefs);
  const owned = useMemo(() => new Set(ownedList), [ownedList]);
  const ctx = useMemo(
    () => ({ owned, filters: prefs.filters, classes: prefs.classes, mode: prefs.recMode }),
    [owned, prefs.filters, prefs.classes, prefs.recMode],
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

  const handleClearKingdom = () => {
    if (!window.confirm(gallery.confirmClearKingdom(t.kingdoms[prefs.kingdom].name))) return;
    handleSetMany(kingdomRelics.map((r) => r.id), false);
  };

  const handleBand = (rarity: Rarity, ids: readonly string[], markAll: boolean) => {
    if (!markAll && !window.confirm(gallery.confirmClearRow(t.rarities[rarity]))) return;
    handleSetMany(ids, markAll);
  };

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

        <section className="overflow-hidden rounded-2xl border border-[#d9d4e2] bg-[#e9e6ef] text-[#3a3546]">
          <header className="flex flex-wrap items-end justify-between gap-2 px-4 pt-4">
            <div>
              <h2 className="text-lg font-bold">
                {gallery.title} ({ownedInKingdom}/{kingdomRelics.length})
              </h2>
              <p className="text-xs text-[#5e5970]">{gallery.hint}</p>
            </div>
            <button
              type="button"
              onClick={handleClearKingdom}
              disabled={ownedInKingdom === 0}
              className="min-h-11 rounded-full border border-[#cfc9da] px-3 text-xs text-[#b4232f] hover:bg-white disabled:text-[#8d8899] disabled:opacity-60 md:min-h-9"
            >
              {gallery.clearKingdom}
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
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-[#3a3546]">
                    <span className="size-2.5 rounded-full" style={{ background: RARITY_INFO[rarity].color }} aria-hidden />
                    {t.rarities[rarity]} {bandOwned}/{band.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleBand(rarity, band.map((r) => r.id), bandOwned < band.length)}
                    className={`min-h-11 rounded-full border border-[#cfc9da] px-3 text-xs hover:bg-white md:min-h-8 ${
                      bandOwned < band.length ? "text-[#4a4558]" : "text-[#b4232f]"
                    }`}
                  >
                    {bandOwned < band.length ? gallery.markBand : gallery.clearBand}
                  </button>
                  <span className="h-px flex-1" style={{ background: RARITY_INFO[rarity].color }} />
                </div>
                {visible.length === 0 ? (
                  <p className="py-2 text-center text-xs text-[#5e5970]">{gallery.emptyBand}</p>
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

          <nav className="sticky bottom-0 flex gap-2 overflow-x-auto bg-[#2b2833]/95 p-2" aria-label={gallery.kingdomNav}>
            {KINGDOMS.map((kingdom) => {
              const active = kingdom === prefs.kingdom;
              return (
                <button
                  key={kingdom}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updatePrefs({ kingdom })}
                  className={`flex min-h-11 shrink-0 flex-col items-center justify-center rounded-full px-5 py-1 leading-tight transition ${
                    active ? "bg-[#d9e36a] text-[#2b2833]" : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <span className="text-sm font-semibold">{t.kingdoms[kingdom].name}</span>
                  {t.kingdoms[kingdom].collection && (
                    <span className="text-[11px] opacity-80">{t.kingdoms[kingdom].collection}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </section>

        <RelicSets kingdom={prefs.kingdom} owned={owned} />

        <PhotoImportTeaser />
      </div>

      <aside className="min-w-0">
        <RelicRecommendations ctx={ctx} kingdom={prefs.kingdom} onModeChange={(recMode) => updatePrefs({ recMode })} />
      </aside>
    </div>
  );
}
