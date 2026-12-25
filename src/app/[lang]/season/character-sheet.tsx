"use client";

import { LevelStepper } from "@/components/level-stepper";
import { NumberField } from "@/components/number-field";
import { ResourceIcon } from "@/components/resource-icon";
import { useI18n } from "@/i18n/locale-context";
import type { Dictionary } from "@/i18n/th";
import { ELEMENT_INFO } from "@/lib/relics";
import {
  RELIC_SLOT_ELEMENTS,
  RESOURCES,
  TRACKS,
  formatNumber,
  trackBase,
  trackCap,
  unitPoints,
  type SeasonConfig,
  type TrackId,
} from "@/lib/season";

const MAX_LEVEL = 999;

/** Desktop placement of the five gear pieces around the character card, like the in-game screen. */
const GEAR_PLACEMENT = [
  "md:col-start-1 md:row-start-1",
  "md:col-start-1 md:row-start-2",
  "md:col-start-1 md:row-start-3",
  "md:col-start-3 md:row-start-1",
  "md:col-start-3 md:row-start-2",
] as const;

const SECTION_GRID: Record<Exclude<TrackId, "gear">, string> = {
  skill: "grid-cols-2 sm:grid-cols-4",
  fantomon: "grid-cols-2 sm:grid-cols-4",
  relic: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5",
};

const SECTION_ICON: Record<TrackId, string> = {
  gear: "⚔️",
  skill: "✨",
  fantomon: "🐾",
  relic: "🏺",
};

export const slotLabel = (t: Dictionary, track: TrackId, index: number): string => {
  switch (track) {
    case "gear":
      return t.season.tracks.gear.slots[index] ?? `#${index + 1}`;
    case "skill":
      return t.season.skillSlot(index + 1);
    case "fantomon":
      return t.season.petSlot(index + 1);
    case "relic":
      return t.elements[RELIC_SLOT_ELEMENTS[index]];
    default: {
      const exhaustive: never = track;
      return exhaustive;
    }
  }
};

interface CharacterSheetProps {
  season: SeasonConfig;
  charLevel: number;
  charProgress: number;
  charScore: number;
  levels: Record<TrackId, number[]>;
  scores: Record<TrackId, number>;
  onCharacterChange: (patch: { charLevel?: number; charProgress?: number }) => void;
  onLevelsChange: (track: TrackId, levels: number[]) => void;
}

interface SectionProps {
  track: TrackId;
  season: SeasonConfig;
  charLevel: number;
  levels: number[];
  score: number;
  onChange: (levels: number[]) => void;
}

function SectionHeader({ track, season, levels, score, onChange }: Omit<SectionProps, "charLevel">) {
  const { t } = useI18n();
  const copy = t.season.sheet;
  const points = unitPoints(season, track, trackBase(season, track));
  const resource = TRACKS[track].resource;
  return (
    <header className="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h3 className="flex items-center gap-2 font-semibold">
          <span aria-hidden>{SECTION_ICON[track]}</span>
          {t.season.tracks[track].name}
          <span className="text-sm font-normal text-accent">{t.season.goal.score(formatNumber(score))}</span>
        </h3>
        <p className="flex items-center gap-1 text-xs text-muted">
          <ResourceIcon src={RESOURCES[resource].icon} label={t.season.resources[resource]} size={14} />
          {track === "relic" ? copy.relicPerLevel(points) : copy.perLevel(points)}
        </p>
      </div>
      <div className="w-32">
        <NumberField
          compact
          label={copy.setAll}
          value={Math.min(...levels)}
          max={MAX_LEVEL}
          onChange={(value) => onChange(levels.map(() => value))}
        />
      </div>
    </header>
  );
}

function SlotStepper({ track, season, charLevel, levels, index, onChange }: Omit<SectionProps, "score"> & { index: number }) {
  const { t } = useI18n();
  const copy = t.season.sheet;
  const level = levels[index];
  const base = trackBase(season, track);
  const cap = trackCap(track, charLevel);
  const label = slotLabel(t, track, index);
  return (
    <LevelStepper
      label={label}
      value={level}
      max={MAX_LEVEL}
      accent={track === "relic" ? ELEMENT_INFO[RELIC_SLOT_ELEMENTS[index]].color : undefined}
      badge={
        level >= cap ? <span className="rounded bg-accent/20 px-1.5 text-[11px] font-bold text-accent">{copy.capped}</span> : null
      }
      note={level <= base ? copy.belowBase(base) : null}
      onChange={(value) => onChange(levels.map((lv, i) => (i === index ? value : lv)))}
    />
  );
}

export function CharacterSheet({
  season,
  charLevel,
  charProgress,
  charScore,
  levels,
  scores,
  onCharacterChange,
  onLevelsChange,
}: CharacterSheetProps) {
  const { t } = useI18n();
  const copy = t.season.sheet;
  const slotProps = (track: TrackId) => ({
    track,
    season,
    charLevel,
    levels: levels[track],
    onChange: (next: number[]) => onLevelsChange(track, next),
  });

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-panel-border bg-panel p-4">
      <div>
        <h2 className="text-lg font-semibold">{copy.title}</h2>
        <p className="text-xs text-muted">{copy.hint}</p>
      </div>

      <div className="flex flex-col gap-3">
        <SectionHeader track="gear" season={season} levels={levels.gear} score={scores.gear} onChange={slotProps("gear").onChange} />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_minmax(0,1fr)] md:grid-rows-3">
          <div className="col-span-2 flex flex-col items-center gap-2 rounded-2xl border border-accent/40 bg-accent/10 p-3 md:col-span-1 md:col-start-2 md:row-span-3 md:row-start-1 md:justify-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-background/70 text-4xl" aria-hidden>
              🧙
            </span>
            <div className="text-center">
              <div className="font-semibold">{t.season.character}</div>
              <div className="text-sm text-accent">{t.season.goal.score(formatNumber(charScore))}</div>
            </div>
            <div className="grid w-full max-w-xs grid-cols-2 gap-2 md:grid-cols-1">
              <LevelStepper
                large
                label={copy.level}
                value={charLevel}
                max={MAX_LEVEL}
                note={charLevel < season.base ? copy.belowBase(season.base) : copy.perLevel(season.weights.character)}
                onChange={(value) => onCharacterChange({ charLevel: value })}
              />
              <LevelStepper
                label={copy.exp}
                value={charProgress}
                max={99}
                suffix="%"
                onChange={(value) => onCharacterChange({ charProgress: value })}
              />
            </div>
          </div>
          {levels.gear.map((_, index) => (
            <div key={slotLabel(t, "gear", index)} className={GEAR_PLACEMENT[index]}>
              <SlotStepper {...slotProps("gear")} index={index} />
            </div>
          ))}
        </div>
      </div>

      {(["skill", "fantomon", "relic"] as const).map((track) => (
        <div key={track} className="flex flex-col gap-3 border-t border-panel-border pt-4">
          <SectionHeader track={track} season={season} levels={levels[track]} score={scores[track]} onChange={slotProps(track).onChange} />
          <div className={`grid gap-2 ${SECTION_GRID[track]}`}>
            {levels[track].map((_, index) => (
              <SlotStepper key={slotLabel(t, track, index)} {...slotProps(track)} index={index} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
