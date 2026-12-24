"use client";

import type { ChangeEvent } from "react";
import { useI18n } from "@/i18n/locale-context";
import {
  ELEMENTS,
  ELEMENT_INFO,
  ELEMENT_STATS,
  MAIN_STATS,
  MIN_TIERS,
  STAT_GROUPS,
  statGroup,
  type Element,
  type ElementStat,
  type MinTier,
  type RelicFilters,
  type StatGroup,
} from "@/lib/relics";

interface RelicFiltersProps {
  filters: RelicFilters;
  hasClasses: boolean;
  hideOthers: boolean;
  missingOnly: boolean;
  gameLayout: boolean;
  onFiltersChange: (filters: RelicFilters) => void;
  onHideOthersChange: (value: boolean) => void;
  onMissingOnlyChange: (value: boolean) => void;
  onGameLayoutChange: (value: boolean) => void;
  onReset: () => void;
}

const isStatGroup = (value: string): value is StatGroup => (STAT_GROUPS as readonly string[]).includes(value);
const isElementStat = (value: string): value is ElementStat => (ELEMENT_STATS as readonly string[]).includes(value);
const isMinTier = (value: string): value is MinTier => (MIN_TIERS as readonly string[]).includes(value);

const selectClass = "rounded-lg border border-panel-border bg-background px-2 py-1.5 text-sm disabled:opacity-40";

export function RelicFiltersBar({
  filters,
  hasClasses,
  hideOthers,
  missingOnly,
  gameLayout,
  onFiltersChange,
  onHideOthersChange,
  onMissingOnlyChange,
  onGameLayoutChange,
  onReset,
}: RelicFiltersProps) {
  const { t } = useI18n();
  const copy = t.relics.filters;
  const visibleStats = MAIN_STATS.filter((s) => filters.statGroup === "all" || statGroup(s) === filters.statGroup);

  const handleElement = (element: Element) =>
    onFiltersChange({
      ...filters,
      elements: filters.elements.includes(element)
        ? filters.elements.filter((e) => e !== element)
        : [...filters.elements, element],
    });

  const handleGroup = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    const group = isStatGroup(value) ? value : "all";
    const keepStat = filters.mainStat === "all" || group === "all" || statGroup(filters.mainStat) === group;
    onFiltersChange({ ...filters, statGroup: group, mainStat: keepStat ? filters.mainStat : "all" });
  };

  const handleMainStat = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    onFiltersChange({ ...filters, mainStat: MAIN_STATS.includes(value) ? value : "all" });
  };

  const handleElementStat = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    onFiltersChange({ ...filters, elementStat: isElementStat(value) ? value : "all" });
  };

  const handleMinTier = (event: ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    onFiltersChange({ ...filters, minTier: isMinTier(value) ? value : "all" });
  };

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-panel-border bg-panel p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">{copy.element}</span>
        {ELEMENTS.map((element) => {
          const active = filters.elements.includes(element);
          return (
            <button
              key={element}
              type="button"
              aria-pressed={active}
              onClick={() => handleElement(element)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition ${
                active ? "border-transparent text-black" : "border-panel-border text-muted hover:text-foreground"
              }`}
              style={active ? { background: ELEMENT_INFO[element].color } : undefined}
            >
              <span className="size-2.5 rounded-full" style={{ background: ELEMENT_INFO[element].color }} aria-hidden />
              {t.elements[element]}
            </button>
          );
        })}
        <span className="text-xs text-muted">{copy.allElements}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">{copy.options}</span>
        <select aria-label={copy.statGroupAria} value={filters.statGroup} onChange={handleGroup} className={selectClass}>
          <option value="all">{copy.allGroups}</option>
          {STAT_GROUPS.map((g) => (
            <option key={g} value={g}>
              {t.statGroups[g]}
            </option>
          ))}
        </select>
        <select aria-label={copy.mainStatAria} value={filters.mainStat} onChange={handleMainStat} className={selectClass}>
          <option value="all">{copy.allMainStats}</option>
          {visibleStats.map((s) => (
            <option key={s} value={s}>
              {t.stats[s] ?? s}
            </option>
          ))}
        </select>
        <select aria-label={copy.elementStatAria} value={filters.elementStat} onChange={handleElementStat} className={selectClass}>
          <option value="all">{copy.elementStatAll}</option>
          {ELEMENT_STATS.map((s) => (
            <option key={s} value={s}>
              {t.elementStats[s]}
            </option>
          ))}
        </select>
        <select
          aria-label={copy.tierAria}
          value={hasClasses ? filters.minTier : "all"}
          onChange={handleMinTier}
          disabled={!hasClasses}
          title={hasClasses ? undefined : copy.pickClassFirst}
          className={selectClass}
        >
          {MIN_TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {copy.tierPrefix}
              {t.minTiers[tier]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hideOthers} onChange={(e) => onHideOthersChange(e.target.checked)} />
          {copy.hideOthers}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={missingOnly} onChange={(e) => onMissingOnlyChange(e.target.checked)} />
          {copy.missingOnly}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={gameLayout} onChange={(e) => onGameLayoutChange(e.target.checked)} />
          {copy.gameLayout}
        </label>
        <button type="button" onClick={onReset} className="ml-auto text-muted underline hover:text-foreground">
          {copy.reset}
        </button>
      </div>
    </section>
  );
}
