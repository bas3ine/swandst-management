"use client";

import { NumberField } from "@/components/number-field";
import { ResourceIcon } from "@/components/resource-icon";
import { useI18n } from "@/i18n/locale-context";
import type { Dictionary } from "@/i18n/th";
import {
  RELIC_SLOT_ELEMENTS,
  RESOURCES,
  TRACKS,
  costToTarget,
  formatNumber,
  formatShort,
  trackBase,
  unitCost,
  unitPoints,
  type Projection,
  type SeasonConfig,
  type TrackId,
} from "@/lib/season";

export interface TrackInputs {
  levels: number[];
  owned: number;
  daily: number;
  refills: number;
}

interface TrackPanelProps {
  track: TrackId;
  season: SeasonConfig;
  inputs: TrackInputs;
  days: number;
  budget: number;
  projection: Projection;
  scoreNow: number;
  scoreEnd: number;
  onChange: (inputs: TrackInputs) => void;
}

const TABLE_ROWS = 12;

const slotLabel = (t: Dictionary, track: TrackId, index: number): string => {
  switch (track) {
    case "gear":
      return t.season.tracks.gear.slots[index] ?? `#${index + 1}`;
    case "skill":
      return t.season.skillSlot(index + 1);
    case "fantomon":
      return t.season.petSlot(index + 1);
    case "relic":
      return t.season.relicSlot(t.elements[RELIC_SLOT_ELEMENTS[index]]);
    default: {
      const exhaustive: never = track;
      return exhaustive;
    }
  }
};

export function TrackPanel({ track, season, inputs, days, budget, projection, scoreNow, scoreEnd, onChange }: TrackPanelProps) {
  const { t } = useI18n();
  const copy = t.season.panel;
  const info = TRACKS[track];
  const resource = RESOURCES[info.resource];
  const resourceName = t.season.resources[info.resource];
  const refillName = t.season.refills[track];
  const base = trackBase(season, track);
  const minLevel = Math.min(...inputs.levels);
  const cap = projection.cappedAt;
  const rowCount = Number.isFinite(cap) ? Math.max(0, Math.min(TABLE_ROWS, cap - minLevel)) : TABLE_ROWS;
  const rows = Array.from({ length: rowCount }, (_, i) => minLevel + i);

  const setLevel = (index: number, value: number) =>
    onChange({ ...inputs, levels: inputs.levels.map((lv, i) => (i === index ? value : lv)) });
  const setAll = (value: number) => onChange({ ...inputs, levels: inputs.levels.map(() => value) });

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-panel-border bg-panel p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <ResourceIcon src={resource.icon} label={resourceName} size={32} />
          {t.season.tracks[track].name}
        </h2>
        <div className="text-right text-sm">
          <span className="text-muted">{copy.score} </span>
          <span className="font-semibold">{formatNumber(scoreNow)}</span>
          <span className="text-muted"> {copy.toEnd} </span>
          <span className="font-semibold text-accent">{formatNumber(scoreEnd)}</span>
        </div>
      </header>

      <div className="flex flex-wrap items-end gap-2">
        {inputs.levels.map((lv, i) => (
          <div key={slotLabel(t, track, i)} className="w-24">
            <NumberField compact label={slotLabel(t, track, i)} value={lv} max={999} onChange={(v) => setLevel(i, v)} />
          </div>
        ))}
        <div className="w-28">
          <NumberField compact label={copy.setAll} value={minLevel} max={999} onChange={setAll} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <NumberField
          label={
            <>
              <ResourceIcon src={resource.icon} label={resourceName} size={16} /> {copy.owned(resourceName)}
            </>
          }
          value={inputs.owned}
          onChange={(owned) => onChange({ ...inputs, owned })}
        />
        <NumberField
          label={copy.daily(resourceName)}
          value={inputs.daily}
          onChange={(daily) => onChange({ ...inputs, daily })}
        />
        <NumberField
          label={
            <>
              <ResourceIcon src={info.refill.icon} label={refillName} size={16} />{" "}
              {copy.refill(refillName, formatShort(info.refill.amount))}
            </>
          }
          value={inputs.refills}
          max={10_000}
          onChange={(refills) => onChange({ ...inputs, refills })}
        />
      </div>

      <div className="grid gap-2 rounded-xl bg-background/60 p-3 text-sm sm:grid-cols-2">
        <p>
          <span className="text-muted">{copy.total(days)} </span>
          <span className="font-semibold">{formatNumber(budget)}</span>
        </p>
        <p>
          <span className="text-muted">{copy.levelsEnd} </span>
          <span className="font-semibold text-accent">{projection.levels.join(" / ")}</span>
          <span className="text-muted"> {copy.cap(Number.isFinite(cap) ? String(cap) : "—")}</span>
        </p>
        <p>
          <span className="text-muted">{copy.left} </span>
          {formatNumber(projection.left)}
          {projection.nextCost !== null && (
            <span className="text-muted"> {copy.needMore(formatNumber(Math.max(0, projection.nextCost - projection.left)))}</span>
          )}
        </p>
        {projection.gold > 0 && (
          <p className="flex items-center gap-1">
            <ResourceIcon src={RESOURCES.gold.icon} label={t.season.resources.gold} size={16} />
            <span className="text-muted">{copy.gold}</span> {formatShort(projection.gold)}
          </p>
        )}
      </div>

      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="py-1 pr-2 font-normal">{copy.colLevel}</th>
                <th className="py-1 pr-2 font-normal">{track === "relic" ? copy.colCostRelic : copy.colCost}</th>
                <th className="py-1 pr-2 font-normal">{copy.colPoints}</th>
                <th className="py-1 pr-2 font-normal">{copy.colPerPoint}</th>
                <th className="py-1 font-normal">{copy.colCumulative}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lv) => {
                const cost = unitCost(track, lv);
                const points = unitPoints(season, track, lv);
                const reachable = lv < Math.max(...projection.levels);
                return (
                  <tr key={lv} className={`border-t border-panel-border ${reachable ? "font-semibold text-accent" : ""}`}>
                    <td className="py-1 pr-2 whitespace-nowrap">
                      {reachable ? "✓ " : ""}
                      {lv} → {lv + 1}
                    </td>
                    <td className="py-1 pr-2">{formatShort(cost)}</td>
                    <td className="py-1 pr-2">{points > 0 ? `+${points}` : <span className="text-muted">{copy.belowBase(base)}</span>}</td>
                    <td className="py-1 pr-2">{points > 0 ? formatShort(cost / points) : "—"}</td>
                    <td className="py-1">{formatShort(costToTarget(track, inputs.levels, lv + 1))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {info.estimatedBelow !== undefined && minLevel < info.estimatedBelow && (
            <p className="mt-1 text-xs text-muted">{copy.estimated(info.estimatedBelow)}</p>
          )}
        </div>
      )}
    </section>
  );
}
