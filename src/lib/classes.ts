import type { Element, ElementStat, Relic } from "@/lib/relics";

export const TIERS = ["S", "A", "B", "C"] as const;
export type Tier = (typeof TIERS)[number];

export const TIER_INFO: Record<Tier, { color: string; weight: number }> = {
  S: { color: "#ff5d73", weight: 2 },
  A: { color: "#ff9f43", weight: 1.4 },
  B: { color: "#f5d547", weight: 1 },
  C: { color: "#7d8096", weight: 0.5 },
};

export const CLASS_IDS = ["knight", "duelist", "sorcerer", "sageDps", "sageHeal"] as const;
export type ClassId = (typeof CLASS_IDS)[number];

export interface ClassGuide {
  path: string;
  color: string;
  primaryElements: readonly Element[];
  secondaryElements: readonly Element[];
  elementStat: ElementStat;
  /** Relic main stats by priority (most important first); anything not listed is tier C. */
  tiers: Readonly<Partial<Record<Exclude<Tier, "C">, readonly string[]>>>;
}

export const CLASS_GUIDES: Record<ClassId, ClassGuide> = {
  knight: {
    path: "Warrior → Knight → Paladin → Guardian",
    color: "#5fb3ff",
    primaryElements: ["water"],
    secondaryElements: ["light"],
    elementStat: "resist",
    tiers: {
      S: ["BlockPercent", "DmgReducePercent", "CritAvoidPercent"],
      A: ["Defence", "BaseDefencePercent", "MaxHp", "BaseMaxHpPercent", "Speed", "BaseSpeedPercent", "KongFuResistance", "ElementResistance"],
      B: ["Attack", "BaseAttackPercent", "DmgAddPercent", "EffectDodge"],
    },
  },
  duelist: {
    path: "Warrior → Duelist → Berserker → Conqueror",
    color: "#ff7a59",
    primaryElements: ["dark"],
    secondaryElements: ["fire"],
    elementStat: "damage",
    tiers: {
      S: ["KongFuMaster", "CritRatePercent", "CritPowerPercent", "DmgAddPercent"],
      A: ["Speed", "BaseSpeedPercent", "BlockAvoidPercent", "Attack", "BaseAttackPercent"],
      B: ["MaxHp", "BaseMaxHpPercent", "Defence", "BaseDefencePercent", "DmgReducePercent"],
    },
  },
  sorcerer: {
    path: "Mage → Sorcerer → Archmage → Destroyer",
    color: "#c58bff",
    primaryElements: ["light"],
    secondaryElements: ["fire", "wind"],
    elementStat: "damage",
    tiers: {
      S: ["ElementMaster", "CritRatePercent", "CritPowerPercent", "DmgAddPercent"],
      A: ["BlockAvoidPercent", "Speed", "BaseSpeedPercent", "Attack", "BaseAttackPercent"],
      B: ["EffectRate", "MaxHp", "BaseMaxHpPercent", "Defence", "BaseDefencePercent", "DmgReducePercent"],
    },
  },
  sageDps: {
    path: "Mage → Sage → Arcanist → Dominator",
    color: "#8b7bff",
    primaryElements: ["dark"],
    secondaryElements: [],
    elementStat: "damage",
    tiers: {
      S: ["ElementMaster", "EffectRate", "BlockAvoidPercent", "CritRatePercent"],
      A: ["CritPowerPercent", "DmgAddPercent", "Speed", "BaseSpeedPercent", "Attack", "BaseAttackPercent"],
      B: ["MaxHp", "BaseMaxHpPercent", "Defence", "BaseDefencePercent", "DmgReducePercent"],
    },
  },
  sageHeal: {
    path: "Mage → Sage → Arcanist → Dominator",
    color: "#5fd4a0",
    primaryElements: ["dark"],
    secondaryElements: [],
    elementStat: "resist",
    tiers: {
      S: ["Speed", "BaseSpeedPercent", "EffectRate"],
      A: ["MaxHp", "BaseMaxHpPercent", "DmgReducePercent", "CritAvoidPercent", "Defence", "BaseDefencePercent"],
      B: ["Attack", "BaseAttackPercent", "CritRatePercent", "EffectDodge"],
    },
  },
};

const RANKED_TIERS = ["S", "A", "B"] as const;

const tierInClass = (guide: ClassGuide, stat: string): Tier =>
  RANKED_TIERS.find((tier) => guide.tiers[tier]?.includes(stat)) ?? "C";

const bestTier = (tiers: readonly Tier[]): Tier =>
  tiers.reduce<Tier>((best, tier) => (TIERS.indexOf(tier) < TIERS.indexOf(best) ? tier : best), "C");

/** Best tier for a stat across the selected classes; null when no class is selected. */
export const statTier = (stat: string, classes: readonly ClassId[]): Tier | null =>
  classes.length === 0 ? null : bestTier(classes.map((id) => tierInClass(CLASS_GUIDES[id], stat)));

/** Position of a stat inside its tier list across the selected classes, for ordering within a tier. */
export const statRank = (stat: string, classes: readonly ClassId[]): number =>
  Math.min(
    ...classes.flatMap((id) =>
      RANKED_TIERS.flatMap((tier) => {
        const index = CLASS_GUIDES[id].tiers[tier]?.indexOf(stat) ?? -1;
        return index >= 0 ? [index] : [];
      }),
    ),
    Number.MAX_SAFE_INTEGER,
  );

export const elementTier = (element: Element, classes: readonly ClassId[]): Tier | null => {
  if (classes.length === 0) return null;
  const guides = classes.map((id) => CLASS_GUIDES[id]);
  if (guides.some((g) => g.primaryElements.includes(element))) return "S";
  if (guides.some((g) => g.secondaryElements.includes(element))) return "A";
  return "C";
};

const ELEMENT_TIER_FACTOR: Record<Tier, number> = { S: 1.3, A: 1.15, B: 1, C: 1 };

/** Priority multiplier for ranking; 1 when no class is selected. */
export const classFactor = (relic: Relic, classes: readonly ClassId[]): number => {
  const stat = statTier(relic.mainStat, classes);
  const element = elementTier(relic.element, classes);
  if (stat === null || element === null) return 1;
  const elementStatMatch = classes.some((id) => CLASS_GUIDES[id].elementStat === relic.elementStat);
  return TIER_INFO[stat].weight * ELEMENT_TIER_FACTOR[element] * (elementStatMatch ? 1.15 : 1);
};
