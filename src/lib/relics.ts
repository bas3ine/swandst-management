import { TIERS, classFactor, statTier, type ClassId, type Tier } from "@/lib/classes";
import relicData from "@/data/relics.json";
import type { Locale } from "@/i18n/config";

export const KINGDOMS = ["forest", "mountain", "water"] as const;
export type Kingdom = (typeof KINGDOMS)[number];

export const RARITIES = ["mythic", "legendary", "epic", "rare"] as const;
export type Rarity = (typeof RARITIES)[number];

export const ELEMENTS = ["light", "dark", "wind", "water", "fire"] as const;
export type Element = (typeof ELEMENTS)[number];

export type ElementStat = "damage" | "resist";
export type StatGroup = "offense" | "defense" | "speed";

export interface Relic {
  id: string;
  kingdom: Kingdom;
  order: number;
  rarity: Rarity;
  nameTh: string;
  nameEn: string;
  element: Element;
  mainStat: string;
  elementStat: ElementStat;
  setId: string;
  area: number | null;
}

export interface SetBonus {
  stat: string;
  value: number | null;
}

export interface RelicSet {
  id: string;
  name: string;
  members: string[];
  externalMembers: string[];
  externalNames: string[];
  bonuses: SetBonus[];
}

interface RelicDataFile {
  relics: Relic[];
  sets: Record<string, RelicSet>;
}

const data = relicData as unknown as RelicDataFile;

export const RELICS: readonly Relic[] = data.relics;
export const RELIC_SETS: Readonly<Record<string, RelicSet>> = data.sets;
export const RELIC_IDS: ReadonlySet<string> = new Set(RELICS.map((r) => r.id));

export const relicName = (relic: Relic, locale: Locale): string => (locale === "th" ? relic.nameTh : relic.nameEn);

export const RARITY_INFO: Record<Rarity, { color: string; weight: number }> = {
  mythic: { color: "#f5b82e", weight: 5 },
  legendary: { color: "#f08a3c", weight: 3 },
  epic: { color: "#9b6bdf", weight: 2 },
  rare: { color: "#4aa3e8", weight: 1 },
};

export const ELEMENT_INFO: Record<Element, { color: string }> = {
  light: { color: "#e8c547" },
  dark: { color: "#8b5cf6" },
  wind: { color: "#34c38f" },
  water: { color: "#3b9ae1" },
  fire: { color: "#ef5b4c" },
};

export const ELEMENT_STATS = ["damage", "resist"] as const satisfies readonly ElementStat[];
export const STAT_GROUPS = ["offense", "defense", "speed"] as const satisfies readonly StatGroup[];

const STAT_GROUP_OF: Record<string, StatGroup> = {
  Attack: "offense",
  BaseAttackPercent: "offense",
  DmgAddPercent: "offense",
  CritRatePercent: "offense",
  CritPowerPercent: "offense",
  BlockAvoidPercent: "offense",
  KongFuMaster: "offense",
  ElementMaster: "offense",
  EffectRate: "offense",
  Defence: "defense",
  BaseDefencePercent: "defense",
  MaxHp: "defense",
  BaseMaxHpPercent: "defense",
  DmgReducePercent: "defense",
  BlockPercent: "defense",
  CritAvoidPercent: "defense",
  KongFuResistance: "defense",
  ElementResistance: "defense",
  EffectDodge: "defense",
  CureAddPercent: "defense",
  Speed: "speed",
  BaseSpeedPercent: "speed",
};

export const statGroup = (stat: string): StatGroup => STAT_GROUP_OF[stat] ?? "defense";

export const MAIN_STATS: readonly string[] = Object.keys(STAT_GROUP_OF).filter((stat) =>
  RELICS.some((r) => r.mainStat === stat),
);

/** Destiny Fruit chance per fruit of a relic of each rarity (Purrwikimania normal-day table). */
export const FRUIT_RELIC_RATE: Record<Rarity, number> = {
  rare: 0.016,
  epic: 0.005,
  legendary: 0.0015,
  mythic: 0.0003,
};

export type BannerId = "rare" | "epic" | "legendary" | "mythic";

export interface Banner {
  id: BannerId;
  color: string;
  rates: Partial<Record<Rarity, number>>;
}

/** Full-relic rates per pull; the rest of each pull is shards. */
export const BANNERS: readonly Banner[] = [
  { id: "rare", color: RARITY_INFO.rare.color, rates: { rare: 0.05, epic: 0.009, legendary: 0.001 } },
  { id: "epic", color: RARITY_INFO.epic.color, rates: { epic: 0.05, legendary: 0.009, mythic: 0.001 } },
  { id: "legendary", color: RARITY_INFO.legendary.color, rates: { legendary: 0.12, mythic: 0.01 } },
  { id: "mythic", color: RARITY_INFO.mythic.color, rates: { mythic: 0.15 } },
];

export const ELEMENTAL_RATES: Partial<Record<Rarity, number>> = { epic: 0.85, legendary: 0.12, mythic: 0.03 };

/** Minimum class-priority tier a relic's main stat must reach; "all" disables the check. */
export const MIN_TIERS = ["all", "S", "A", "B"] as const;
export type MinTier = (typeof MIN_TIERS)[number];

export interface RelicFilters {
  elements: Element[];
  /** Empty means every main stat. */
  mainStats: string[];
  elementStat: ElementStat | "all";
  minTier: MinTier;
}

export const DEFAULT_FILTERS: RelicFilters = {
  elements: [],
  mainStats: [],
  elementStat: "all",
  minTier: "all",
};

export const statsInGroup = (group: StatGroup): string[] => MAIN_STATS.filter((stat) => statGroup(stat) === group);

const meetsTier = (relic: Relic, minTier: MinTier, classes: readonly ClassId[]): boolean => {
  if (minTier === "all") return true;
  const tier = statTier(relic.mainStat, classes);
  return tier === null || TIERS.indexOf(tier) <= TIERS.indexOf(minTier);
};

export const matchesFilters = (relic: Relic, filters: RelicFilters, classes: readonly ClassId[]): boolean =>
  (filters.elements.length === 0 || filters.elements.includes(relic.element)) &&
  (filters.mainStats.length === 0 || filters.mainStats.includes(relic.mainStat)) &&
  (filters.elementStat === "all" || relic.elementStat === filters.elementStat) &&
  meetsTier(relic, filters.minTier, classes);

export interface SetProgress {
  set: RelicSet;
  owned: number;
  /** Members inside the three kingdoms this app tracks. */
  tracked: number;
  complete: boolean;
}

export const setProgress = (set: RelicSet, owned: ReadonlySet<string>): SetProgress => {
  const tracked = set.members.length - set.externalMembers.length;
  const ownedCount = set.members.filter((id) => owned.has(id)).length;
  return { set, owned: ownedCount, tracked, complete: tracked > 0 && ownedCount === tracked };
};

/** Bonus multiplier for the relic that would finish its set. */
const setFactor = (relic: Relic, owned: ReadonlySet<string>): number => {
  const progress = setProgress(RELIC_SETS[relic.setId], owned);
  return !owned.has(relic.id) && progress.owned === progress.tracked - 1 ? 1.5 : 1;
};

/**
 * "count" treats every missing relic as equally wanted and ignores filters and class;
 * "priority" counts only relics that pass the filters and ranks by class tier S → A → B.
 */
export const REC_MODES = ["count", "priority"] as const;
export type RecMode = (typeof REC_MODES)[number];

export interface ValueContext {
  owned: ReadonlySet<string>;
  filters: RelicFilters;
  classes: readonly ClassId[];
  mode: RecMode;
}

/** Value of obtaining this relic now; 0 if already owned or not wanted in this mode. */
export const relicValue = (relic: Relic, ctx: ValueContext): number => {
  if (ctx.owned.has(relic.id)) return 0;
  switch (ctx.mode) {
    case "count":
      return 1;
    case "priority":
      return matchesFilters(relic, ctx.filters, ctx.classes)
        ? RARITY_INFO[relic.rarity].weight * classFactor(relic, ctx.classes) * setFactor(relic, ctx.owned)
        : 0;
    default: {
      const unhandled: never = ctx.mode;
      throw new Error(`Unknown recommendation mode: ${String(unhandled)}`);
    }
  }
};

export const relicsOf = (kingdom: Kingdom): Relic[] => RELICS.filter((r) => r.kingdom === kingdom);

/** Expected outcome of one fruit or pull. */
export interface Yield {
  /** Expected value (rarity × class priority × set bonus). */
  value: number;
  /** Chance of a new wanted relic. */
  newChance: number;
  /** Chance of a new wanted relic per class tier; all zero without a class or in "count" mode. */
  tierChance: Record<Tier, number>;
}

const EMPTY_YIELD: Yield = { value: 0, newChance: 0, tierChance: { S: 0, A: 0, B: 0, C: 0 } };

const addYield = (a: Yield, b: Yield): Yield => ({
  value: a.value + b.value,
  newChance: a.newChance + b.newChance,
  tierChance: { S: a.tierChance.S + b.tierChance.S, A: a.tierChance.A + b.tierChance.A, B: a.tierChance.B + b.tierChance.B, C: a.tierChance.C + b.tierChance.C },
});

/** Yield of getting this exact relic with the given chance. */
const relicYield = (relic: Relic, chance: number, ctx: ValueContext): Yield => {
  const value = relicValue(relic, ctx);
  if (value === 0) return EMPTY_YIELD;
  const tier = ctx.mode === "priority" ? statTier(relic.mainStat, ctx.classes) : null;
  const tierChance = { ...EMPTY_YIELD.tierChance };
  if (tier !== null) tierChance[tier] = chance;
  return { value: chance * value, newChance: chance, tierChance };
};

/** Yield of getting one uniformly random relic of the pool with the given chance. */
const poolYield = (pool: readonly Relic[], chance: number, ctx: ValueContext): Yield =>
  pool.length === 0
    ? EMPTY_YIELD
    : pool.reduce((acc, relic) => addYield(acc, relicYield(relic, chance / pool.length, ctx)), EMPTY_YIELD);

const TIE = 1e-12;

/** Sort comparator, best first: by tier S → A → B → C in "priority" mode, then by value. */
export const compareYield = (a: Yield, b: Yield): number => {
  for (const tier of TIERS) {
    const diff = b.tierChance[tier] - a.tierChance[tier];
    if (Math.abs(diff) > TIE) return diff;
  }
  return b.value - a.value;
};

export interface AreaPlan {
  kingdom: Kingdom;
  area: number;
  relics: Relic[];
  missing: Relic[];
  wantedMissing: Relic[];
  perFruit: Yield;
}

/**
 * Assumes the area's Goddess Statue is active, so a relic roll of rarity R pays
 * that area's own relic of rarity R. Mythic rolls pay a random mythic of the kingdom.
 */
export const planAreas = (kingdom: Kingdom, ctx: ValueContext): AreaPlan[] => {
  const kingdomRelics = relicsOf(kingdom);
  const mythic = poolYield(kingdomRelics.filter((r) => r.rarity === "mythic"), FRUIT_RELIC_RATE.mythic, ctx);
  const areas = [...new Set(kingdomRelics.flatMap((r) => (r.area === null ? [] : [r.area])))].sort((a, b) => a - b);

  return areas
    .map((area) => {
      const relics = kingdomRelics.filter((r) => r.area === area);
      const missing = relics.filter((r) => !ctx.owned.has(r.id));
      const wantedMissing = missing.filter((r) => relicValue(r, ctx) > 0);
      const perFruit = relics.reduce((acc, r) => addYield(acc, relicYield(r, FRUIT_RELIC_RATE[r.rarity], ctx)), mythic);
      return { kingdom, area, relics, missing, wantedMissing, perFruit };
    })
    .sort((a, b) => compareYield(a.perFruit, b.perFruit) || a.area - b.area);
};

export interface PullPlan {
  kingdom: Kingdom;
  element: Element | null;
  perPull: Yield;
}

const pullYield = (rates: Partial<Record<Rarity, number>>, pool: readonly Relic[], ctx: ValueContext): Yield =>
  RARITIES.reduce(
    (acc, rarity) => addYield(acc, poolYield(pool.filter((r) => r.rarity === rarity), rates[rarity] ?? 0, ctx)),
    EMPTY_YIELD,
  );

const byYield = (a: PullPlan, b: PullPlan): number => compareYield(a.perPull, b.perPull);

export const planBanner = (banner: Banner, ctx: ValueContext): PullPlan[] =>
  KINGDOMS.map((kingdom) => ({ kingdom, element: null, perPull: pullYield(banner.rates, relicsOf(kingdom), ctx) })).sort(byYield);

export const planElemental = (ctx: ValueContext): PullPlan[] =>
  KINGDOMS.flatMap((kingdom) =>
    ELEMENTS.map((element) => ({
      kingdom,
      element,
      perPull: pullYield(ELEMENTAL_RATES, relicsOf(kingdom).filter((r) => r.element === element), ctx),
    })),
  ).sort(byYield);

export const formatPercent = (value: number, digits = 2): string => `${(value * 100).toFixed(digits)}%`;
