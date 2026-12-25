import type { CSSProperties } from "react";
import spriteData from "@/data/relic-sprites.json";
import { asset } from "@/lib/asset";
import type { Kingdom, Relic } from "@/lib/relics";

interface SpriteData {
  columns: number;
  sheets: Record<Kingdom, { file: string; rows: number }>;
  index: Record<string, [Kingdom, number]>;
}

const sprites = spriteData as unknown as SpriteData;

const spriteStyle = (relic: Relic): CSSProperties | null => {
  const entry = sprites.index[relic.id];
  if (!entry) return null;
  const [kingdom, position] = entry;
  const sheet = sprites.sheets[kingdom];
  const col = position % sprites.columns;
  const row = Math.floor(position / sprites.columns);
  return {
    backgroundImage: `url(${asset(sheet.file)})`,
    backgroundSize: `${sprites.columns * 100}% ${sheet.rows * 100}%`,
    backgroundPosition: `${(col / (sprites.columns - 1)) * 100}% ${(row / Math.max(1, sheet.rows - 1)) * 100}%`,
    backgroundRepeat: "no-repeat",
  };
};

interface RelicSpriteProps {
  relic: Relic;
  /** Accessible name; omit for decorative use next to a visible name. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function RelicSprite({ relic, label, className = "", style }: RelicSpriteProps) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      title={label}
      className={`inline-block shrink-0 ${className}`}
      style={{ ...spriteStyle(relic), ...style }}
    />
  );
}
