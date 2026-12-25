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
  const tierColor = tier !== null && owned ? TIER_INFO[tier].color : null;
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
        className={`relative mt-1 line-clamp-2 min-h-[2.9em] font-medium leading-[1.45] ${large ? "text-xs" : "text-[11px]"} ${
          owned ? "text-[#3a3546]" : "text-[#5e5970]"
        }`}
      >
        {name}
      </span>
      <span className="relative mt-0.5 text-[11px] text-[#5e5970]">{stat}</span>
      <span className="relative mt-0.5 flex items-center gap-1 text-[11px] text-[#5e5970]">
        <span className="inline-block size-2 rounded-full" style={{ background: element.color }} aria-hidden />
        {t.elements[relic.element]}
        <span className="text-[#8d8899]">·</span>
        {relic.area === null ? t.relics.card.cardOnly : t.relics.card.zone(toRoman(relic.area))}
      </span>
      {tier !== null && (
        <span
          className={`absolute left-1.5 top-1.5 rounded-full px-1.5 text-[11px] font-bold ${
            tierColor === null ? "bg-[#dcd8e3] text-[#4a4558]" : "text-black"
          }`}
          style={tierColor === null ? undefined : { background: tierColor }}
        >
          {tier}
        </span>
      )}
      {owned && (
        <span className="absolute right-1.5 top-1.5 rounded-full bg-[#2e7d32] px-1.5 text-[11px] font-bold text-white">{t.relics.card.owned}</span>
      )}
    </button>
  );
}
