"use client";

import Image from "next/image";
import { useI18n } from "@/i18n/locale-context";
import { asset } from "@/lib/asset";
import { relicName, type Relic } from "@/lib/relics";

interface RelicIconProps {
  relic: Relic;
  size?: number;
  owned?: boolean;
}

export function RelicIcon({ relic, size = 40, owned = true }: RelicIconProps) {
  const { locale } = useI18n();
  const name = relicName(relic, locale);
  return (
    <Image
      src={asset(`/relics/${relic.id}.webp`)}
      alt={name}
      title={name}
      width={size}
      height={size}
      unoptimized
      className={`h-auto shrink-0 transition ${owned ? "" : "opacity-40 grayscale"}`}
    />
  );
}
