export const SEASON_IDS = ["s1", "s2", "s3"] as const;
export type SeasonId = (typeof SEASON_IDS)[number];

export interface SeasonConfig {
  label: string;
  base: number;
  baseRelic: number;
  divisor: number;
  fixedStars: number;
  weights: { character: number; skill: number; fantomon: number; relic: number; gear: number };
  milestones: readonly number[];
}

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  s1: {
    label: "ซีซั่น 1",
    base: 100,
    baseRelic: 10,
    divisor: 100,
    fixedStars: 10,
    weights: { character: 100, skill: 13, fantomon: 14, relic: 57, gear: 38 },
    milestones: [10, 20, 30, 40, 56, 72, 88, 104, 128, 152, 176, 200, 230, 260, 290, 320],
  },
  s2: {
    label: "ซีซั่น 2",
    base: 130,
    baseRelic: 13,
    divisor: 27,
    fixedStars: 45,
    weights: { character: 100, skill: 7, fantomon: 8, relic: 33, gear: 18 },
    milestones: [],
  },
  s3: {
    label: "ซีซั่น 3",
    base: 160,
    baseRelic: 16,
    divisor: 13,
    fixedStars: 65,
    weights: { character: 100, skill: 5, fantomon: 6, relic: 26, gear: 14 },
    milestones: [],
  },
};

export const TRACK_IDS = ["gear", "skill", "fantomon", "relic"] as const;
export type TrackId = (typeof TRACK_IDS)[number];

export type ResourceId = "rawOre" | "essence" | "treat" | "blueSand" | "gold";

export interface ResourceInfo {
  th: string;
  icon: string;
}

export const RESOURCES: Record<ResourceId, ResourceInfo> = {
  rawOre: { th: "แร่ดิบ", icon: "/resources/raw-ore.png" },
  essence: { th: "แก่นวิญญาณ", icon: "/resources/essence.png" },
  treat: { th: "ขนมสัตว์เลี้ยง", icon: "/resources/treat.svg" },
  blueSand: { th: "ทรายเวลาฟ้า", icon: "/resources/blue-sand.svg" },
  gold: { th: "ทอง", icon: "/resources/gold.png" },
};

export interface RefillItem {
  th: string;
  icon: string;
  amount: number;
}

export interface TrackInfo {
  th: string;
  slots: number;
  slotLabels: readonly string[];
  resource: ResourceId;
  refill: RefillItem;
  /** True when the cost formula below the season base is extrapolated, not measured. */
  estimatedBelow?: number;
}

const SKILL_LABELS = Array.from({ length: 8 }, (_, i) => `สกิล ${i + 1}`);
const PET_LABELS = Array.from({ length: 4 }, (_, i) => `สัตว์เลี้ยง ${i + 1}`);

export const RELIC_SLOT_ELEMENTS = ["แสง", "มืด", "ลม", "น้ำ", "ไฟ"] as const;
export const RELIC_SLOTS_PER_ELEMENT = 4;

export const TRACKS: Record<TrackId, TrackInfo> = {
  gear: {
    th: "เครื่องสวมใส่",
    slots: 5,
    slotLabels: ["อาวุธ", "หน้ากาก", "เสื้อ", "รองเท้า", "ช่องที่ 5"],
    resource: "rawOre",
    refill: { th: "ค้อนเหล็ก", icon: "/resources/hammer.svg", amount: 610 },
  },
  skill: {
    th: "สกิล",
    slots: 8,
    slotLabels: SKILL_LABELS,
    resource: "essence",
    refill: { th: "สนับมือ", icon: "/resources/knuckles.svg", amount: 1000 },
  },
  fantomon: {
    th: "สัตว์เลี้ยง (Fantomon)",
    slots: 4,
    slotLabels: PET_LABELS,
    resource: "treat",
    refill: { th: "ขนม 10 ชิ้น", icon: "/resources/treat.svg", amount: 10 },
    estimatedBelow: 100,
  },
  relic: {
    th: "ช่อง Relic",
    slots: RELIC_SLOT_ELEMENTS.length,
    slotLabels: RELIC_SLOT_ELEMENTS.map((el) => `ธาตุ${el} (4 ช่อง)`),
    resource: "blueSand",
    refill: { th: "พลั่ว", icon: "/resources/shovel.svg", amount: 568 },
  },
};

const GEAR_ORE_100_109 = [9280, 9375, 9465, 9560, 9650, 9745, 9835, 9930, 10025, 10115];
const TREAT_EXP = 50;

/** Raw Ore for gear L → L+1. Below 100 from in-game screens, 100+ from Primostar. */
export const gearOreCost = (level: number): number => {
  if (level < 100) return Math.max(0, 140 * level - 4580);
  if (level < 110) return GEAR_ORE_100_109[level - 100];
  return 310 + 90 * level;
};

/** Essence for skill L → L+1. */
export const skillEssenceCost = (level: number): number =>
  level < 100 ? Math.max(0, 120 * level - 5860) : 6025 + 60 * (level - 100);

/** Treats for one fantomon L → L+1. Below 100 extrapolated from the 100+ line. */
export const fantomonTreatCost = (level: number): number =>
  Math.ceil(Math.max(TREAT_EXP, 26300 + 500 * (level - 100)) / TREAT_EXP);

/** Blue Chrono Sand for one relic slot L → L+1 (3.2K at 10, 3.52K at 11). */
export const relicSandCost = (level: number): number => 320 * level;

/** Gold side cost; relic gold follows 28.8K at 10 and 31.6K at 11. */
export const goldCost = (track: TrackId, level: number): number => {
  switch (track) {
    case "gear":
      return 2 * gearOreCost(level);
    case "relic":
      return 2880 * level;
    case "skill":
    case "fantomon":
      return 0;
    default: {
      const exhaustive: never = track;
      return exhaustive;
    }
  }
};

/** Cost in the track's main resource for upgrading ONE slot group once. */
export const unitCost = (track: TrackId, level: number): number => {
  switch (track) {
    case "gear":
      return gearOreCost(level);
    case "skill":
      return skillEssenceCost(level);
    case "fantomon":
      return fantomonTreatCost(level);
    case "relic":
      return relicSandCost(level) * RELIC_SLOTS_PER_ELEMENT;
    default: {
      const exhaustive: never = track;
      return exhaustive;
    }
  }
};

/** Points from upgrading ONE slot group once above the base. */
export const unitPoints = (season: SeasonConfig, track: TrackId, level: number): number => {
  switch (track) {
    case "gear":
      return level >= season.base ? season.weights.gear : 0;
    case "skill":
      return level >= season.base ? season.weights.skill : 0;
    case "fantomon":
      return level >= season.base ? season.weights.fantomon : 0;
    case "relic":
      return level >= season.baseRelic ? season.weights.relic * RELIC_SLOTS_PER_ELEMENT : 0;
    default: {
      const exhaustive: never = track;
      return exhaustive;
    }
  }
};

export const trackBase = (season: SeasonConfig, track: TrackId): number =>
  track === "relic" ? season.baseRelic : season.base;

/** Season caps (Primostar / EOG S1 rule): skill ≤ char, pet ≤ next tens, relic ≤ pet cap / 10. */
export const trackCap = (track: TrackId, charLevel: number): number => {
  const petCap = Math.floor(charLevel / 10) * 10 + 10;
  switch (track) {
    case "gear":
      return Number.POSITIVE_INFINITY;
    case "skill":
      return charLevel;
    case "fantomon":
      return petCap;
    case "relic":
      return petCap / 10;
    default: {
      const exhaustive: never = track;
      return exhaustive;
    }
  }
};

export const trackScore = (season: SeasonConfig, track: TrackId, levels: readonly number[]): number => {
  const base = trackBase(season, track);
  const perLevel = unitPoints(season, track, base);
  return levels.reduce((sum, lv) => sum + Math.max(0, lv - base) * perLevel, 0);
};

export const characterScore = (season: SeasonConfig, level: number, progress: number): number =>
  Math.max(0, level - season.base + (level >= season.base ? progress : 0)) * season.weights.character;

export const starsFor = (season: SeasonConfig, score: number): number =>
  Math.floor(score / season.divisor) + season.fixedStars;

export const nextMilestone = (season: SeasonConfig, stars: number): number | null =>
  season.milestones.find((m) => m > stars) ?? null;

export interface Projection {
  levels: number[];
  spent: number;
  left: number;
  gold: number;
  upgrades: number;
  cappedAt: number;
  /** Cost of the next level-up of the lowest slot that is not capped, if any. */
  nextCost: number | null;
}

/** Spend a budget greedily on the lowest slot first, the way players balance levels. */
export const projectTrack = (track: TrackId, start: readonly number[], budget: number, cap: number): Projection => {
  const levels = [...start];
  let left = Math.max(0, budget);
  let gold = 0;
  let upgrades = 0;
  const maxUpgrades = 10_000;

  while (upgrades < maxUpgrades) {
    const open = levels.map((lv, i) => ({ lv, i })).filter(({ lv }) => lv < cap);
    if (open.length === 0) break;
    const lowest = open.reduce((a, b) => (b.lv < a.lv ? b : a));
    const cost = unitCost(track, lowest.lv);
    if (cost > left) break;
    left -= cost;
    gold += goldCost(track, lowest.lv) * (track === "relic" ? RELIC_SLOTS_PER_ELEMENT : 1);
    levels[lowest.i] += 1;
    upgrades += 1;
  }

  const open = levels.filter((lv) => lv < cap);
  const nextCost = open.length === 0 ? null : unitCost(track, Math.min(...open));
  return { levels, spent: Math.max(0, budget) - left, left, gold, upgrades, cappedAt: cap, nextCost };
};

/** Total main-resource cost to bring every slot up to `target`. */
export const costToTarget = (track: TrackId, start: readonly number[], target: number): number =>
  start.reduce((sum, lv) => {
    let total = 0;
    for (let l = lv; l < target; l += 1) total += unitCost(track, l);
    return sum + total;
  }, 0);

export const formatNumber = (value: number): string =>
  Number.isFinite(value) ? Math.round(value).toLocaleString("th-TH") : "∞";

export const formatShort = (value: number): string => {
  if (!Number.isFinite(value)) return "∞";
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
  return Math.round(value).toString();
};
