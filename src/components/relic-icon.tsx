"use client";

import { useI18n } from "@/i18n/locale-context";
import { relicName, type Relic } from "@/lib/relics";
import { RelicSprite } from "./relic-sprite";

interface RelicIconProps {
  relic: Relic;
  size?: number;
  owned?: boolean;
}

export function RelicIcon({ relic, size = 40, owned = true }: RelicIconProps) {
  const { locale } = useI18n();
  return (
    <RelicSprite
      relic={relic}
      label={relicName(relic, locale)}
      className={`transition ${owned ? "" : "opacity-40 grayscale"}`}
      style={{ width: size, height: size }}
    />
  );
}
