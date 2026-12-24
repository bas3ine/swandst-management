"use client";

import Image from "next/image";
import { useI18n } from "@/i18n/locale-context";
import { asset } from "@/lib/asset";
import { TIER_INFO, type Tier } from "@/lib/classes";
import { ELEMENT_INFO, RARITY_INFO, relicName, type Relic } from "@/lib/relics";
import { toRoman } from "@/lib/roman";

interface RelicCardProps {
  relic: Relic;
  owned: boolean;
  tier: Tier | null;
  large: boolean;
  onToggle: (id: string) => void;
}

export function RelicCard({ relic, owned, tier, large, onToggle }: RelicCardProps) {
  const { locale, t } = useI18n();
  const rarity = RARITY_INFO[relic.rarity];
  const name = relicName(relic, locale);
  const altName = relicName(relic, locale === "th" ? "en" : "th");
  const stat = t.stats[relic.mainStat] ?? relic.mainStat;
  const element = ELEMENT_INFO[relic.element];
  const tierColor = tier === null ? null : TIER_INFO[tier].color;
  const handleClick = () => onToggle(relic.id);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={owned}
      title={`${name} (${altName})\n${stat} · ${t.elementStats[relic.elementStat]} (${t.elements[relic.element]})${
        tier === null ? "" : `\n${t.relics.card.priority}: ${tier} ${t.tiers[tier]}`
      }`}
      className="group relative flex flex-col items-center rounded-xl border-2 bg-[#f4f2f7] px-1.5 pb-2 pt-3 text-center shadow-sm transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent"
      style={{ borderColor: tierColor ?? (owned ? "#d9d4e2" : "#d9d4e299") }}
    >
      <span
        aria-hidden
        className={`absolute left-1/2 top-2 aspect-square -translate-x-1/2 rounded-full transition ${large ? "w-24" : "w-16"} ${
          owned ? "opacity-90" : "opacity-0"
        }`}
        style={{ background: `radial-gradient(circle, ${rarity.color} 0%, ${rarity.color}66 40%, transparent 70%)` }}
      />
      <Image
        src={asset(`/relics/${relic.id}.webp`)}
        alt=""
        width={96}
        height={96}
        unoptimized
        className={`relative w-auto max-w-full object-contain transition ${large ? "h-20" : "h-16"} ${
          owned ? "" : "opacity-45 grayscale"
        }`}
      />
      <span
        className={`relative mt-1 line-clamp-2 min-h-8 font-medium ${large ? "text-xs leading-4" : "text-[11px] leading-4"} ${
          owned ? "text-[#3a3546]" : "text-[#8d8899]"
        }`}
      >
        {name}
      </span>
      <span className="relative mt-0.5 text-[10px] text-[#6d6879]">{stat}</span>
      <span className="relative mt-0.5 flex items-center gap-1 text-[10px] text-[#6d6879]">
        <span className="inline-block size-2 rounded-full" style={{ background: element.color }} aria-hidden />
        {t.elements[relic.element]}
        <span className="text-[#b5b0c0]">·</span>
        {relic.area === null ? t.relics.card.cardOnly : t.relics.card.zone(toRoman(relic.area))}
      </span>
      {tier !== null && tierColor !== null && (
        <span
          className="absolute left-1.5 top-1.5 rounded-full px-1.5 text-[10px] font-bold text-black"
          style={{ background: tierColor }}
        >
          {tier}
        </span>
      )}
      {owned && (
        <span className="absolute right-1.5 top-1.5 rounded-full bg-[#6cc070] px-1.5 text-[10px] font-bold text-white">{t.relics.card.owned}</span>
      )}
    </button>
  );
}
