import type { Element, ElementStat, Relic } from "@/lib/relics";

export const TIERS = ["S", "A", "B", "C"] as const;
export type Tier = (typeof TIERS)[number];

export const TIER_INFO: Record<Tier, { th: string; color: string; weight: number }> = {
  S: { th: "สำคัญมาก", color: "#ff5d73", weight: 2 },
  A: { th: "สำคัญ", color: "#ff9f43", weight: 1.4 },
  B: { th: "พอใช้", color: "#f5d547", weight: 1 },
  C: { th: "ไม่จำเป็น", color: "#7d8096", weight: 0.5 },
};

export const CLASS_IDS = ["knight", "duelist", "sorcerer", "sageDps", "sageHeal"] as const;
export type ClassId = (typeof CLASS_IDS)[number];

export interface ClassGuide {
  th: string;
  en: string;
  path: string;
  role: string;
  color: string;
  primaryElements: readonly Element[];
  secondaryElements: readonly Element[];
  elementStat: ElementStat;
  /** Relic main stats by priority; anything not listed is tier C. */
  tiers: Readonly<Partial<Record<Exclude<Tier, "C">, readonly string[]>>>;
  note: string;
}

export const CLASS_GUIDES: Record<ClassId, ClassGuide> = {
  knight: {
    th: "อัศวิน",
    en: "Knight",
    path: "Warrior → Knight → Paladin → Guardian",
    role: "แทงค์",
    color: "#5fb3ff",
    primaryElements: ["water"],
    secondaryElements: ["light"],
    elementStat: "resist",
    tiers: {
      S: ["BlockPercent", "DmgReducePercent", "CritAvoidPercent"],
      A: ["Defence", "BaseDefencePercent", "MaxHp", "BaseMaxHpPercent", "Speed", "BaseSpeedPercent", "KongFuResistance", "ElementResistance"],
      B: ["Attack", "BaseAttackPercent", "DmgAddPercent", "EffectDodge"],
    },
    note: "บล็อกต้องเกิน 100% เพราะแม่นยำของศัตรูหักล้างบล็อก — มิธิกเป้าหมาย: น้ำค้างเลียนแบบชีวิต (บล็อก)",
  },
  duelist: {
    th: "นักดวล",
    en: "Duelist",
    path: "Warrior → Duelist → Berserker → Conqueror",
    role: "ดาเมจระยะประชิด",
    color: "#ff7a59",
    primaryElements: ["dark"],
    secondaryElements: ["fire"],
    elementStat: "damage",
    tiers: {
      S: ["CritRatePercent", "CritPowerPercent", "DmgAddPercent"],
      A: ["Speed", "BaseSpeedPercent", "KongFuMaster", "BlockAvoidPercent", "Attack", "BaseAttackPercent"],
      B: ["MaxHp", "BaseMaxHpPercent", "Defence", "BaseDefencePercent", "DmgReducePercent"],
    },
    note: "สายคริ: อัตราคริ > ดาเมจคริ > แม่นยำ — ธาตุมืดก่อน แล้วไฟตอน Conqueror — มิธิกเป้าหมาย: ด้ามดาบนางพราย (คริ)",
  },
  sorcerer: {
    th: "จอมเวท",
    en: "Sorcerer",
    path: "Mage → Sorcerer → Archmage → Destroyer",
    role: "ดาเมจระยะไกล",
    color: "#c58bff",
    primaryElements: ["light"],
    secondaryElements: ["fire", "wind"],
    elementStat: "damage",
    tiers: {
      S: ["CritRatePercent", "CritPowerPercent", "DmgAddPercent"],
      A: ["BlockAvoidPercent", "ElementMaster", "Speed", "BaseSpeedPercent", "Attack", "BaseAttackPercent"],
      B: ["EffectRate", "MaxHp", "BaseMaxHpPercent", "Defence", "BaseDefencePercent", "DmgReducePercent"],
    },
    note: "แสงต้องมี ไฟแรงตอน Destroyer (T4) รองลงมาลม — ต้องมีแม่นยำไว้สู้อัศวิน — มิธิกเป้าหมาย: ด้ามดาบนางพราย (คริ)",
  },
  sageDps: {
    th: "ปราชญ์ สายดาเมจ",
    en: "Sage (DPS)",
    path: "Mage → Sage → Arcanist → Dominator",
    role: "ดาเมจต่อเนื่อง/ติดสถานะ",
    color: "#8b7bff",
    primaryElements: ["dark"],
    secondaryElements: [],
    elementStat: "damage",
    tiers: {
      S: ["EffectRate", "BlockAvoidPercent", "CritRatePercent"],
      A: ["CritPowerPercent", "DmgAddPercent", "ElementMaster", "Speed", "BaseSpeedPercent", "Attack", "BaseAttackPercent"],
      B: ["MaxHp", "BaseMaxHpPercent", "Defence", "BaseDefencePercent", "DmgReducePercent"],
    },
    note: "ติดสถานะ ≥ แม่นยำ > อัตราคริ > ดาเมจคริ — เน้นธาตุมืด",
  },
  sageHeal: {
    th: "ปราชญ์ สายฮีล",
    en: "Sage (Healer)",
    path: "Mage → Sage → Arcanist → Dominator",
    role: "ฮีล/ซัพพอร์ต",
    color: "#5fd4a0",
    primaryElements: ["dark"],
    secondaryElements: [],
    elementStat: "resist",
    tiers: {
      S: ["Speed", "BaseSpeedPercent", "EffectRate"],
      A: ["MaxHp", "BaseMaxHpPercent", "DmgReducePercent", "CritAvoidPercent", "Defence", "BaseDefencePercent"],
      B: ["Attack", "BaseAttackPercent", "CritRatePercent", "EffectDodge"],
    },
    note: "ความเร็วเพื่อออกตัวก่อน + ความถึก — ธาตุขึ้นกับบิลด์ ส่วนใหญ่ใช้มืด",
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

export const CLASS_SOURCES =
  "อ้างอิง: Prydwen (Knight/Sorcerer build guide), Tien's Guides, BlueStacks class guide, Kanstein, Gameriftory — แนวทางชุมชน ปรับตามสกิลที่ใช้จริงได้";
