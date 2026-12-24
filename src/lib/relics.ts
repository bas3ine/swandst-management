import { TIERS, classFactor, statTier, type ClassId } from "@/lib/classes";
import relicData from "@/data/relics.json";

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

export const KINGDOM_INFO: Record<Kingdom, { th: string; collection: string; en: string }> = {
  forest: { th: "อาณาจักรป่า", collection: "สมบัติสรรพสิ่ง", en: "Verdantglade" },
  mountain: { th: "อาณาจักรภูเขา", collection: "คลังลับเทพจักรกล", en: "Cinder Ridge" },
  water: { th: "อาณาจักรน้ำ", collection: "ตำนานนิศวงโลกีย์", en: "Aqualis" },
};

export const RARITY_INFO: Record<Rarity, { th: string; color: string; weight: number }> = {
  mythic: { th: "มิธิก (เหลือง)", color: "#f5b82e", weight: 5 },
  legendary: { th: "เลเจนด์ (ส้ม)", color: "#f08a3c", weight: 3 },
  epic: { th: "อีพิก (ม่วง)", color: "#9b6bdf", weight: 2 },
  rare: { th: "แรร์ (ฟ้า)", color: "#4aa3e8", weight: 1 },
};

export const ELEMENT_INFO: Record<Element, { th: string; color: string }> = {
  light: { th: "แสง", color: "#e8c547" },
  dark: { th: "มืด", color: "#8b5cf6" },
  wind: { th: "ลม", color: "#34c38f" },
  water: { th: "น้ำ", color: "#3b9ae1" },
  fire: { th: "ไฟ", color: "#ef5b4c" },
};

export const ELEMENT_STAT_INFO: Record<ElementStat, string> = {
  damage: "เพิ่มดาเมจธาตุ",
  resist: "ต้านทานธาตุ",
};

export const STAT_GROUP_INFO: Record<StatGroup, string> = {
  offense: "สายโจมตี",
  defense: "สายป้องกัน",
  speed: "ความเร็ว",
};

const STAT_INFO: Record<string, { th: string; group: StatGroup }> = {
  Attack: { th: "โจมตี", group: "offense" },
  BaseAttackPercent: { th: "โจมตี %", group: "offense" },
  DmgAddPercent: { th: "เพิ่มดาเมจ %", group: "offense" },
  CritRatePercent: { th: "อัตราคริ %", group: "offense" },
  CritPowerPercent: { th: "ดาเมจคริ %", group: "offense" },
  BlockAvoidPercent: { th: "แม่นยำ % (เจาะบล็อก)", group: "offense" },
  KongFuMaster: { th: "ชำนาญกายภาพ", group: "offense" },
  ElementMaster: { th: "ชำนาญธาตุ", group: "offense" },
  EffectRate: { th: "ติดสถานะ", group: "offense" },
  Defence: { th: "ป้องกัน", group: "defense" },
  BaseDefencePercent: { th: "ป้องกัน %", group: "defense" },
  MaxHp: { th: "HP", group: "defense" },
  BaseMaxHpPercent: { th: "HP %", group: "defense" },
  DmgReducePercent: { th: "ลดดาเมจ %", group: "defense" },
  BlockPercent: { th: "บล็อก %", group: "defense" },
  CritAvoidPercent: { th: "ต้านคริ %", group: "defense" },
  KongFuResistance: { th: "ต้านกายภาพ", group: "defense" },
  ElementResistance: { th: "ต้านธาตุ", group: "defense" },
  EffectDodge: { th: "ต้านสถานะ", group: "defense" },
  CureAddPercent: { th: "เพิ่มการรักษา %", group: "defense" },
  Speed: { th: "ความเร็ว", group: "speed" },
  BaseSpeedPercent: { th: "ความเร็ว %", group: "speed" },
};

export const statLabel = (stat: string): string => STAT_INFO[stat]?.th ?? stat;
export const statGroup = (stat: string): StatGroup => STAT_INFO[stat]?.group ?? "defense";

export const MAIN_STATS: readonly string[] = Object.keys(STAT_INFO).filter((stat) =>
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
  th: string;
  color: string;
  rates: Partial<Record<Rarity, number>>;
  pity: string;
}

/** Full-relic rates per pull; the rest of each pull is shards. */
export const BANNERS: readonly Banner[] = [
  { id: "rare", th: "การ์ดฟ้า", color: RARITY_INFO.rare.color, rates: { rare: 0.05, epic: 0.009, legendary: 0.001 }, pity: "การันตีแรร์ขึ้นไปทุก 10" },
  { id: "epic", th: "การ์ดม่วง", color: RARITY_INFO.epic.color, rates: { epic: 0.05, legendary: 0.009, mythic: 0.001 }, pity: "การันตีอีพิกขึ้นไปทุก 10" },
  { id: "legendary", th: "การ์ดส้ม", color: RARITY_INFO.legendary.color, rates: { legendary: 0.12, mythic: 0.01 }, pity: "การันตีมิธิกที่ 250" },
  { id: "mythic", th: "การ์ดเหลือง", color: RARITY_INFO.mythic.color, rates: { mythic: 0.15 }, pity: "การันตีมิธิกทุก 10" },
];

export const ELEMENTAL_RATES: Partial<Record<Rarity, number>> = { epic: 0.85, legendary: 0.12, mythic: 0.03 };

/** Minimum class-priority tier a relic's main stat must reach; "all" disables the check. */
export type MinTier = "all" | "S" | "A" | "B";

export const MIN_TIER_INFO: Record<MinTier, string> = {
  all: "ทุกระดับ",
  S: "เฉพาะสำคัญมาก",
  A: "สำคัญขึ้นไป",
  B: "พอใช้ขึ้นไป",
};

export interface RelicFilters {
  elements: Element[];
  statGroup: StatGroup | "all";
  mainStat: string;
  elementStat: ElementStat | "all";
  minTier: MinTier;
}

export const DEFAULT_FILTERS: RelicFilters = {
  elements: [],
  statGroup: "all",
  mainStat: "all",
  elementStat: "all",
  minTier: "all",
};

const meetsTier = (relic: Relic, minTier: MinTier, classes: readonly ClassId[]): boolean => {
  if (minTier === "all") return true;
  const tier = statTier(relic.mainStat, classes);
  return tier === null || TIERS.indexOf(tier) <= TIERS.indexOf(minTier);
};

export const matchesFilters = (relic: Relic, filters: RelicFilters, classes: readonly ClassId[]): boolean =>
  (filters.elements.length === 0 || filters.elements.includes(relic.element)) &&
  (filters.statGroup === "all" || statGroup(relic.mainStat) === filters.statGroup) &&
  (filters.mainStat === "all" || relic.mainStat === filters.mainStat) &&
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

export interface ValueContext {
  owned: ReadonlySet<string>;
  filters: RelicFilters;
  classes: readonly ClassId[];
}

/** Value of obtaining this relic now; 0 if already owned or filtered out. */
export const relicValue = (relic: Relic, ctx: ValueContext): number => {
  if (ctx.owned.has(relic.id) || !matchesFilters(relic, ctx.filters, ctx.classes)) return 0;
  return RARITY_INFO[relic.rarity].weight * classFactor(relic, ctx.classes) * setFactor(relic, ctx.owned);
};

export const relicsOf = (kingdom: Kingdom): Relic[] => RELICS.filter((r) => r.kingdom === kingdom);

interface PoolStats {
  /** Chance that one random relic of this pool is new and wanted. */
  newChance: number;
  /** Average value of one random relic of this pool. */
  avgValue: number;
}

const poolStats = (pool: readonly Relic[], ctx: ValueContext): PoolStats => {
  if (pool.length === 0) return { newChance: 0, avgValue: 0 };
  const wantedMissing = pool.filter((r) => relicValue(r, ctx) > 0).length;
  const totalValue = pool.reduce((sum, r) => sum + relicValue(r, ctx), 0);
  return { newChance: wantedMissing / pool.length, avgValue: totalValue / pool.length };
};

export interface AreaPlan {
  kingdom: Kingdom;
  area: number;
  relics: Relic[];
  missing: Relic[];
  wantedMissing: Relic[];
  /** Expected value per Destiny Fruit. */
  valuePerFruit: number;
  /** Chance per fruit of a new wanted relic. */
  newChancePerFruit: number;
}

/**
 * Assumes the area's Goddess Statue is active, so a relic roll of rarity R pays
 * that area's own relic of rarity R. Mythic rolls pay a random mythic of the kingdom.
 */
export const planAreas = (kingdom: Kingdom, ctx: ValueContext): AreaPlan[] => {
  const kingdomRelics = relicsOf(kingdom);
  const mythic = poolStats(kingdomRelics.filter((r) => r.rarity === "mythic"), ctx);
  const areas = [...new Set(kingdomRelics.flatMap((r) => (r.area === null ? [] : [r.area])))].sort((a, b) => a - b);

  return areas
    .map((area) => {
      const relics = kingdomRelics.filter((r) => r.area === area);
      const missing = relics.filter((r) => !ctx.owned.has(r.id));
      const wantedMissing = missing.filter((r) => relicValue(r, ctx) > 0);
      const valuePerFruit =
        relics.reduce((sum, r) => sum + FRUIT_RELIC_RATE[r.rarity] * relicValue(r, ctx), 0) +
        FRUIT_RELIC_RATE.mythic * mythic.avgValue;
      const newChancePerFruit =
        wantedMissing.reduce((sum, r) => sum + FRUIT_RELIC_RATE[r.rarity], 0) +
        FRUIT_RELIC_RATE.mythic * mythic.newChance;
      return { kingdom, area, relics, missing, wantedMissing, valuePerFruit, newChancePerFruit };
    })
    .sort((a, b) => b.valuePerFruit - a.valuePerFruit || a.area - b.area);
};

export interface PullPlan {
  kingdom: Kingdom;
  element: Element | null;
  valuePerPull: number;
  newChancePerPull: number;
}

const planPull = (
  rates: Partial<Record<Rarity, number>>,
  pool: readonly Relic[],
  ctx: ValueContext,
): Pick<PullPlan, "valuePerPull" | "newChancePerPull"> =>
  RARITIES.reduce(
    (acc, rarity) => {
      const rate = rates[rarity] ?? 0;
      if (rate === 0) return acc;
      const stats = poolStats(pool.filter((r) => r.rarity === rarity), ctx);
      return {
        valuePerPull: acc.valuePerPull + rate * stats.avgValue,
        newChancePerPull: acc.newChancePerPull + rate * stats.newChance,
      };
    },
    { valuePerPull: 0, newChancePerPull: 0 },
  );

export const planBanner = (banner: Banner, ctx: ValueContext): PullPlan[] =>
  KINGDOMS.map((kingdom) => ({ kingdom, element: null, ...planPull(banner.rates, relicsOf(kingdom), ctx) })).sort(
    (a, b) => b.valuePerPull - a.valuePerPull,
  );

export const planElemental = (ctx: ValueContext): PullPlan[] =>
  KINGDOMS.flatMap((kingdom) =>
    ELEMENTS.map((element) => ({
      kingdom,
      element,
      ...planPull(
        ELEMENTAL_RATES,
        relicsOf(kingdom).filter((r) => r.element === element),
        ctx,
      ),
    })),
  ).sort((a, b) => b.valuePerPull - a.valuePerPull);

export const formatPercent = (value: number, digits = 2): string => `${(value * 100).toFixed(digits)}%`;
