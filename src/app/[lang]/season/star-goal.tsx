"use client";

import type { ReactNode } from "react";
import { NumberField } from "@/components/number-field";
import { ResourceIcon } from "@/components/resource-icon";
import { useI18n } from "@/i18n/locale-context";
import {
  RESOURCES,
  TRACKS,
  TRACK_IDS,
  characterLevelsNeeded,
  fixWithTrack,
  formatNumber,
  formatShort,
  scoreForStars,
  starsFor,
  trackCap,
  type SeasonConfig,
  type TrackId,
} from "@/lib/season";

const MAX_STARS = 9_999;
const SHOWN_MILESTONES = 3;

interface StarGoalProps {
  id: string;
  season: SeasonConfig;
  total: number;
  charLevel: number;
  charProgress: number;
  charScore: number;
  levels: Record<TrackId, number[]>;
  scores: Record<TrackId, number>;
  /** 0 means "the next star". */
  targetStars: number;
  onTargetChange: (stars: number) => void;
}

const roundUp = (value: number, digits: number): string => {
  const factor = 10 ** digits;
  return (Math.ceil(value * factor) / factor).toFixed(digits);
};

function OptionRow({ icon, name, children }: { icon: string; name: string; children: ReactNode }) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-xl bg-background/60 px-3 py-2 text-sm">
      <span className="flex items-center gap-2 font-semibold">
        <span aria-hidden>{icon}</span>
        {name}
      </span>
      <span className="flex flex-col items-end text-right">{children}</span>
    </li>
  );
}

const TRACK_ICON: Record<TrackId, string> = { gear: "⚔️", skill: "✨", fantomon: "🐾", relic: "🏺" };

export function StarGoal({
  id,
  season,
  total,
  charLevel,
  charProgress,
  charScore,
  levels,
  scores,
  targetStars,
  onTargetChange,
}: StarGoalProps) {
  const { t } = useI18n();
  const copy = t.season.goal;
  const starsNow = starsFor(season, total);
  const nextStar = starsNow + 1;
  const target = targetStars > 0 ? targetStars : nextStar;
  const need = scoreForStars(season, target) - total;
  const intoStar = (total - scoreForStars(season, starsNow)) / season.divisor;
  const milestones = season.milestones.filter((m) => m > nextStar).slice(0, SHOWN_MILESTONES);
  const charLevels = characterLevelsNeeded(season, charLevel, charProgress / 100, need);

  const chipClass = (active: boolean) =>
    `min-h-11 rounded-full px-3 text-sm transition md:min-h-9 ${
      active ? "bg-accent font-semibold text-black" : "border border-panel-border text-muted hover:text-foreground"
    }`;

  return (
    <section id={id} className="flex scroll-mt-4 flex-col gap-4 rounded-2xl border border-panel-border bg-panel p-4">
      <div className="text-center">
        <div className="text-xs text-muted">{copy.starsNow}</div>
        <div className="text-4xl font-bold">{starsNow} ⭐</div>
        <div className="text-xs text-muted">{copy.score(formatNumber(total))}</div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-background"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(intoStar * 100)}
          aria-label={copy.progress(formatNumber(scoreForStars(season, nextStar) - total), nextStar)}
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, intoStar * 100)}%` }} />
        </div>
        <div className="mt-1 text-xs text-muted">{copy.progress(formatNumber(scoreForStars(season, nextStar) - total), nextStar)}</div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="text-sm font-semibold">{copy.target}</div>
        <div className="flex flex-wrap items-end gap-2">
          <button type="button" aria-pressed={targetStars === 0} onClick={() => onTargetChange(0)} className={chipClass(targetStars === 0)}>
            {copy.nextStar(nextStar)}
          </button>
          {milestones.map((m) => (
            <button key={m} type="button" aria-pressed={targetStars === m} onClick={() => onTargetChange(m)} className={chipClass(targetStars === m)}>
              {copy.reward(m)}
            </button>
          ))}
          <div className="w-28">
            <NumberField compact label={copy.customTarget} value={target} max={MAX_STARS} onChange={onTargetChange} />
          </div>
        </div>
      </div>

      {need <= 0 ? (
        <p className="rounded-xl bg-accent/15 p-3 text-center font-semibold text-accent">{copy.reached(target)}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="rounded-xl bg-accent/15 p-3 text-center font-semibold text-accent">{copy.need(formatNumber(need), target)}</p>
          <div>
            <div className="text-sm font-semibold">{copy.optionsTitle}</div>
            <p className="text-xs text-muted">{copy.optionsHint}</p>
          </div>
          <ul className="flex flex-col gap-1.5">
            <OptionRow icon="🧙" name={t.season.character}>
              <span className="font-semibold">
                {charLevel >= season.base && charLevels < 1
                  ? copy.charExp(roundUp(charLevels * 100, 0))
                  : copy.charLevels(roundUp(charLevels, 1))}
              </span>
            </OptionRow>
            {TRACK_IDS.map((track) => {
              const cap = trackCap(track, charLevel);
              const fix = fixWithTrack(season, track, levels[track], need, cap);
              const resource = TRACKS[track].resource;
              return (
                <OptionRow key={track} icon={TRACK_ICON[track]} name={t.season.tracks[track].name}>
                  {fix.reached ? (
                    <>
                      <span className="font-semibold">
                        {(track === "relic" ? copy.relicUpgrades : copy.upgrades)(formatNumber(fix.upgrades))}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted">
                        <ResourceIcon src={RESOURCES[resource].icon} label={t.season.resources[resource]} size={14} />
                        {formatShort(fix.cost)} {t.season.resources[resource]}
                        {fix.gold > 0 && ` + ${formatShort(fix.gold)} ${t.season.resources.gold}`}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-muted">{copy.blocked(cap, formatNumber(fix.points))}</span>
                  )}
                </OptionRow>
              );
            })}
          </ul>
        </div>
      )}

      <details className="text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold md:min-h-8">{copy.breakdown}</summary>
        <dl className="mt-1 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-muted">
          <dt>{t.season.character}</dt>
          <dd className="text-right text-foreground">{formatNumber(charScore)}</dd>
          {TRACK_IDS.map((track) => (
            <div key={track} className="contents">
              <dt>{t.season.tracks[track].name}</dt>
              <dd className="text-right text-foreground">{formatNumber(scores[track])}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

export function StarBar({ season, total, href }: { season: SeasonConfig; total: number; href: string }) {
  const { t } = useI18n();
  const stars = starsFor(season, total);
  return (
    <a
      href={href}
      className="fixed inset-x-3 bottom-3 z-30 flex min-h-12 items-center justify-center rounded-full bg-accent px-4 text-sm font-semibold text-black shadow-xl lg:hidden"
    >
      {t.season.goal.bar(stars, formatNumber(scoreForStars(season, stars + 1) - total), stars + 1)}
    </a>
  );
}
