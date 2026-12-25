"use client";

import { useState, type ChangeEvent } from "react";
import { useI18n } from "@/i18n/locale-context";
import {
  ELEMENTS,
  ELEMENT_INFO,
  ELEMENT_STATS,
  MIN_TIERS,
  type Element,
  type ElementStat,
  type MinTier,
  type RelicFilters,
} from "@/lib/relics";
import { MainStatPicker } from "./main-stat-picker";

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

const isElementStat = (value: string): value is ElementStat => (ELEMENT_STATS as readonly string[]).includes(value);
const isMinTier = (value: string): value is MinTier => (MIN_TIERS as readonly string[]).includes(value);

const selectClass =
  "min-h-11 rounded-lg border border-input-border bg-background px-2 text-base disabled:opacity-40 sm:text-sm md:min-h-9";
const checkboxLabelClass = "flex min-h-11 items-center gap-2 md:min-h-8";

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
  const [expanded, setExpanded] = useState(false);
  const activeCount = [
    filters.elements.length > 0,
    filters.mainStats.length > 0,
    filters.elementStat !== "all",
    hasClasses && filters.minTier !== "all",
    missingOnly,
  ].filter(Boolean).length;

  const handleElement = (element: Element) =>
    onFiltersChange({
      ...filters,
      elements: filters.elements.includes(element)
        ? filters.elements.filter((e) => e !== element)
        : [...filters.elements, element],
    });

  const handleMainStats = (mainStats: string[]) => onFiltersChange({ ...filters, mainStats });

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
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex min-h-11 items-center justify-between gap-2 text-left lg:hidden"
      >
        <span className="font-semibold">
          {copy.show} <span className="text-sm font-normal text-muted">· {copy.active(activeCount)}</span>
        </span>
        <span className="text-muted" aria-hidden>
          {expanded ? "▲" : "▼"}
        </span>
      </button>
      <div className={`${expanded ? "flex" : "hidden"} flex-col gap-3 lg:flex`}>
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
              className={`flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm transition md:min-h-8 ${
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
        <MainStatPicker selected={filters.mainStats} onChange={handleMainStats} />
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
          className={selectClass}
        >
          {MIN_TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {copy.tierPrefix}
              {t.minTiers[tier]}
            </option>
          ))}
        </select>
        {!hasClasses && <span className="text-xs text-muted">({copy.pickClassFirst})</span>}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 text-sm">
        <label className={checkboxLabelClass}>
          <input type="checkbox" className="size-5 md:size-4" checked={hideOthers} onChange={(e) => onHideOthersChange(e.target.checked)} />
          {copy.hideOthers}
        </label>
        <label className={checkboxLabelClass}>
          <input type="checkbox" className="size-5 md:size-4" checked={missingOnly} onChange={(e) => onMissingOnlyChange(e.target.checked)} />
          {copy.missingOnly}
        </label>
        <label className={checkboxLabelClass}>
          <input type="checkbox" className="size-5 md:size-4" checked={gameLayout} onChange={(e) => onGameLayoutChange(e.target.checked)} />
          {copy.gameLayout}
        </label>
        <button
          type="button"
          onClick={onReset}
          className="ml-auto min-h-11 px-2 text-muted underline hover:text-foreground md:min-h-8"
        >
          {copy.reset}
        </button>
      </div>
      </div>
    </section>
  );
}
