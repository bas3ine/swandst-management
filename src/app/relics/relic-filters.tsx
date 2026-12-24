import type { ChangeEvent } from "react";
import {
  ELEMENTS,
  ELEMENT_INFO,
  ELEMENT_STAT_INFO,
  FOCUS_INFO,
  MAIN_STATS,
  STAT_GROUP_INFO,
  statGroup,
  statLabel,
  type Element,
  type ElementStat,
  type Focus,
  type RelicFilters,
  type StatGroup,
} from "@/lib/relics";

interface RelicFiltersProps {
  filters: RelicFilters;
  focus: Focus;
  hideOthers: boolean;
  missingOnly: boolean;
  onFiltersChange: (filters: RelicFilters) => void;
  onFocusChange: (focus: Focus) => void;
  onHideOthersChange: (value: boolean) => void;
  onMissingOnlyChange: (value: boolean) => void;
  onReset: () => void;
}

const STAT_GROUPS = Object.keys(STAT_GROUP_INFO) as StatGroup[];
const ELEMENT_STATS = Object.keys(ELEMENT_STAT_INFO) as ElementStat[];
const FOCUSES = Object.keys(FOCUS_INFO) as Focus[];

const isStatGroup = (value: string): value is StatGroup => (STAT_GROUPS as string[]).includes(value);
const isElementStat = (value: string): value is ElementStat => (ELEMENT_STATS as string[]).includes(value);

const selectClass = "rounded-lg border border-panel-border bg-background px-2 py-1.5 text-sm";

export function RelicFiltersBar({
  filters,
  focus,
  hideOthers,
  missingOnly,
  onFiltersChange,
  onFocusChange,
  onHideOthersChange,
  onMissingOnlyChange,
  onReset,
}: RelicFiltersProps) {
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

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-panel-border bg-panel p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">ธาตุ</span>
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
              {ELEMENT_INFO[element].th}
            </button>
          );
        })}
        <span className="text-xs text-muted">(ไม่เลือก = ทุกธาตุ)</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">ออปชัน</span>
        <select aria-label="กลุ่มสเตตัสหลัก" value={filters.statGroup} onChange={handleGroup} className={selectClass}>
          <option value="all">ทุกสาย</option>
          {STAT_GROUPS.map((g) => (
            <option key={g} value={g}>
              {STAT_GROUP_INFO[g]}
            </option>
          ))}
        </select>
        <select aria-label="สเตตัสหลัก" value={filters.mainStat} onChange={handleMainStat} className={selectClass}>
          <option value="all">ทุกสเตตัสหลัก</option>
          {visibleStats.map((s) => (
            <option key={s} value={s}>
              {statLabel(s)}
            </option>
          ))}
        </select>
        <select aria-label="สเตตัสธาตุ" value={filters.elementStat} onChange={handleElementStat} className={selectClass}>
          <option value="all">สเตตัสธาตุ: ทั้งหมด</option>
          {ELEMENT_STATS.map((s) => (
            <option key={s} value={s}>
              {ELEMENT_STAT_INFO[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-sm text-muted">เน้น</span>
        {FOCUSES.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={focus === f}
            onClick={() => onFocusChange(f)}
            className={`rounded-full px-3 py-1 text-sm transition ${
              focus === f ? "bg-accent font-semibold text-black" : "border border-panel-border text-muted hover:text-foreground"
            }`}
          >
            {FOCUS_INFO[f]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={hideOthers} onChange={(e) => onHideOthersChange(e.target.checked)} />
          ซ่อนอันที่ไม่ตรงตัวกรอง
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={missingOnly} onChange={(e) => onMissingOnlyChange(e.target.checked)} />
          แสดงเฉพาะที่ยังไม่มี
        </label>
        <button type="button" onClick={onReset} className="ml-auto text-muted underline hover:text-foreground">
          ล้างตัวกรอง
        </button>
      </div>
    </section>
  );
}
