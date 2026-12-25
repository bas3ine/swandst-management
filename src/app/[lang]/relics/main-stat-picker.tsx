"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/i18n/locale-context";
import { STAT_GROUPS, statsInGroup, type StatGroup } from "@/lib/relics";

interface MainStatPickerProps {
  selected: readonly string[];
  onChange: (stats: string[]) => void;
}

const MAX_NAMED = 2;
const optionClass = "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 hover:bg-background md:min-h-8";

export function MainStatPicker({ selected, onChange }: MainStatPickerProps) {
  const { t } = useI18n();
  const copy = t.relics.filters;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const statName = (stat: string): string => t.stats[stat] ?? stat;
  const summary =
    selected.length === 0
      ? copy.allMainStats
      : selected.length <= MAX_NAMED
        ? selected.map(statName).join(", ")
        : copy.mainStatsCount(selected.length);

  const handleStat = (stat: string) =>
    onChange(selected.includes(stat) ? selected.filter((s) => s !== stat) : [...selected, stat]);

  const handleGroup = (group: StatGroup) => {
    const members = statsInGroup(group);
    const allSelected = members.every((stat) => selected.includes(stat));
    onChange(
      allSelected
        ? selected.filter((stat) => !members.includes(stat))
        : [...selected, ...members.filter((stat) => !selected.includes(stat))],
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="relative w-full sm:w-auto" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={copy.mainStatAria}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg sm:max-w-64 border bg-background px-2 text-base sm:text-sm md:min-h-9 ${
          selected.length > 0 ? "border-accent" : "border-input-border"
        }`}
      >
        <span className="truncate">{summary}</span>
        <span className="text-xs text-muted" aria-hidden>
          ▾
        </span>
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute inset-x-0 z-20 mt-1 max-h-[60vh] overflow-y-auto sm:right-auto sm:w-80 rounded-xl border border-panel-border bg-panel p-2 shadow-xl"
        >
          {STAT_GROUPS.map((group) => {
            const members = statsInGroup(group);
            const count = members.filter((stat) => selected.includes(stat)).length;
            return (
              <fieldset key={group} className="mb-1 border-b border-panel-border pb-1 last:mb-0 last:border-0">
                <legend className="sr-only">{t.statGroups[group]}</legend>
                <label className={`${optionClass} font-semibold`}>
                  <input
                    type="checkbox"
                    className="size-5 md:size-4"
                    checked={count === members.length}
                    ref={(el) => {
                      if (el) el.indeterminate = count > 0 && count < members.length;
                    }}
                    onChange={() => handleGroup(group)}
                  />
                  {t.statGroups[group]}
                </label>
                {members.map((stat) => (
                  <label key={stat} className={`${optionClass} pl-7 text-sm`}>
                    <input
                      type="checkbox"
                      className="size-5 md:size-4"
                      checked={selected.includes(stat)}
                      onChange={() => handleStat(stat)}
                    />
                    {statName(stat)}
                  </label>
                ))}
              </fieldset>
            );
          })}
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="mt-1 min-h-11 w-full rounded-lg text-sm text-muted underline hover:text-foreground md:min-h-8"
            >
              {copy.clearMainStats}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
