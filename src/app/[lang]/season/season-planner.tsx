"use client";

import { use, useMemo } from "react";
import { browser } from "react-dom";
import { NumberField } from "@/components/number-field";
import { useI18n } from "@/i18n/locale-context";
import {
  SEASONS,
  SEASON_IDS,
  TRACKS,
  TRACK_IDS,
  characterScore,
  formatNumber,
  nextMilestone,
  projectTrack,
  starsFor,
  trackCap,
  trackScore,
  type SeasonId,
  type TrackId,
} from "@/lib/season";
import { useStoredState } from "@/lib/use-stored-state";
import { TrackPanel, type TrackInputs } from "./track-panel";

interface SeasonInputs {
  season: SeasonId;
  days: number;
  charLevel: number;
  charProgress: number;
  charLevelEnd: number;
  tracks: Record<TrackId, TrackInputs>;
}

const defaultTrack = (track: TrackId, level: number): TrackInputs => ({
  levels: Array.from({ length: TRACKS[track].slots }, () => level),
  owned: 0,
  daily: 0,
  refills: 0,
});

const DEFAULT_INPUTS: SeasonInputs = {
  season: "s1",
  days: 30,
  charLevel: 100,
  charProgress: 0,
  charLevelEnd: 110,
  tracks: {
    gear: defaultTrack("gear", 100),
    skill: defaultTrack("skill", 100),
    fantomon: defaultTrack("fantomon", 100),
    relic: defaultTrack("relic", 10),
  },
};

const MAX_LEVEL = 999;
const MAX_AMOUNT = 10_000_000_000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const num = (value: unknown, fallback: number, max: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : fallback;

const parseTrack = (raw: unknown, track: TrackId): TrackInputs => {
  const fallback = DEFAULT_INPUTS.tracks[track];
  if (!isRecord(raw)) return fallback;
  const levels = Array.isArray(raw.levels) ? raw.levels : [];
  return {
    levels: fallback.levels.map((lv, i) => Math.floor(num(levels[i], lv, MAX_LEVEL))),
    owned: num(raw.owned, 0, MAX_AMOUNT),
    daily: num(raw.daily, 0, MAX_AMOUNT),
    refills: num(raw.refills, 0, 10_000),
  };
};

const parseInputs = (raw: unknown): SeasonInputs | null => {
  if (!isRecord(raw)) return null;
  const tracks = isRecord(raw.tracks) ? raw.tracks : {};
  return {
    season: SEASON_IDS.find((id) => id === raw.season) ?? DEFAULT_INPUTS.season,
    days: num(raw.days, DEFAULT_INPUTS.days, 365),
    charLevel: num(raw.charLevel, DEFAULT_INPUTS.charLevel, MAX_LEVEL),
    charProgress: num(raw.charProgress, 0, 99),
    charLevelEnd: num(raw.charLevelEnd, DEFAULT_INPUTS.charLevelEnd, MAX_LEVEL),
    tracks: {
      gear: parseTrack(tracks.gear, "gear"),
      skill: parseTrack(tracks.skill, "skill"),
      fantomon: parseTrack(tracks.fantomon, "fantomon"),
      relic: parseTrack(tracks.relic, "relic"),
    },
  };
};

const budgetOf = (inputs: TrackInputs, track: TrackId, days: number): number =>
  inputs.owned + days * (inputs.daily + inputs.refills * TRACKS[track].refill.amount);

export function SeasonPlanner() {
  use(browser("Season inputs are stored in localStorage."));
  const { t } = useI18n();
  const copy = t.season;

  const [inputs, setInputs] = useStoredState<SeasonInputs>("sxs.season.v1", DEFAULT_INPUTS, parseInputs);
  const season = SEASONS[inputs.season];
  const charLevelEnd = Math.max(inputs.charLevel, inputs.charLevelEnd);

  const results = useMemo(
    () =>
      TRACK_IDS.map((track) => {
        const trackInputs = inputs.tracks[track];
        const budget = budgetOf(trackInputs, track, inputs.days);
        const projection = projectTrack(track, trackInputs.levels, budget, trackCap(track, charLevelEnd));
        return {
          track,
          budget,
          projection,
          scoreNow: trackScore(season, track, trackInputs.levels),
          scoreEnd: trackScore(season, track, projection.levels),
        };
      }),
    [inputs, season, charLevelEnd],
  );

  const charNow = characterScore(season, inputs.charLevel, inputs.charProgress / 100);
  const charEnd = characterScore(season, charLevelEnd, charLevelEnd === inputs.charLevel ? inputs.charProgress / 100 : 0);
  const totalNow = charNow + results.reduce((s, r) => s + r.scoreNow, 0);
  const totalEnd = charEnd + results.reduce((s, r) => s + r.scoreEnd, 0);
  const starsNow = starsFor(season, totalNow);
  const starsEnd = starsFor(season, totalEnd);
  const milestone = nextMilestone(season, starsEnd);
  const scoreToMilestone = milestone === null ? null : (milestone - season.fixedStars) * season.divisor - totalEnd;

  const update = (patch: Partial<SeasonInputs>) => setInputs((prev) => ({ ...prev, ...patch }));
  const updateTrack = (track: TrackId, value: TrackInputs) =>
    setInputs((prev) => ({ ...prev, tracks: { ...prev.tracks, [track]: value } }));

  return (
    <div className="flex flex-col gap-4">
      <section className="grid gap-4 rounded-2xl border border-panel-border bg-panel p-4 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {SEASON_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={inputs.season === id}
                onClick={() => update({ season: id })}
                className={`min-h-11 rounded-full px-4 text-sm transition md:min-h-9 ${
                  inputs.season === id ? "bg-accent font-semibold text-black" : "border border-panel-border text-muted hover:text-foreground"
                }`}
              >
                {copy.seasons[id]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <NumberField label={copy.charLevel} value={inputs.charLevel} max={MAX_LEVEL} onChange={(charLevel) => update({ charLevel })} />
            <NumberField label={copy.charExp} suffix="%" value={inputs.charProgress} max={99} onChange={(charProgress) => update({ charProgress })} />
            <NumberField label={copy.charLevelEnd} value={inputs.charLevelEnd} max={MAX_LEVEL} onChange={(v) => update({ charLevelEnd: v })} />
            <NumberField label={copy.daysLeft} suffix={copy.days} value={inputs.days} max={365} onChange={(days) => update({ days })} />
          </div>
          <p className="text-xs text-muted">
            {copy.caps(
              charLevelEnd,
              trackCap("fantomon", charLevelEnd),
              trackCap("relic", charLevelEnd),
              season.base,
              season.baseRelic,
            )}
          </p>
        </div>

        <div className="grid min-w-64 grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-background/60 p-3">
            <div className="text-xs text-muted">{copy.now}</div>
            <div className="text-2xl font-bold">{starsNow} ⭐</div>
            <div className="text-xs text-muted">{formatNumber(totalNow)} {copy.points}</div>
          </div>
          <div className="rounded-xl bg-accent/15 p-3">
            <div className="text-xs text-muted">{copy.end}</div>
            <div className="text-2xl font-bold text-accent">{starsEnd} ⭐</div>
            <div className="text-xs text-muted">{formatNumber(totalEnd)} {copy.points}</div>
          </div>
          {milestone !== null && scoreToMilestone !== null && (
            <p className="col-span-2 text-xs text-muted">
              {copy.nextMilestone(milestone, formatNumber(scoreToMilestone))}
            </p>
          )}
          <div className="col-span-2 text-left text-xs text-muted">
            <div>{copy.character}: {formatNumber(charNow)} → {formatNumber(charEnd)}</div>
            {results.map((r) => (
              <div key={r.track}>
                {copy.tracks[r.track].name}: {formatNumber(r.scoreNow)} → {formatNumber(r.scoreEnd)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {results.map((r) => (
        <TrackPanel
          key={r.track}
          track={r.track}
          season={season}
          inputs={inputs.tracks[r.track]}
          days={inputs.days}
          budget={r.budget}
          projection={r.projection}
          scoreNow={r.scoreNow}
          scoreEnd={r.scoreEnd}
          onChange={(value) => updateTrack(r.track, value)}
        />
      ))}

      <button
        type="button"
        onClick={() => setInputs(DEFAULT_INPUTS)}
        className="min-h-11 self-start px-2 text-sm text-muted underline hover:text-foreground"
      >
        {copy.reset}
      </button>
    </div>
  );
}
