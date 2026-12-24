import Image from "next/image";
import { asset } from "@/lib/asset";
import type { Relic } from "@/lib/relics";

interface RelicIconProps {
  relic: Relic;
  size?: number;
  owned?: boolean;
}

export function RelicIcon({ relic, size = 40, owned = true }: RelicIconProps) {
  return (
    <Image
      src={asset(`/relics/${relic.id}.webp`)}
      alt={relic.nameTh}
      title={relic.nameTh}
      width={size}
      height={size}
      unoptimized
      className={`h-auto shrink-0 transition ${owned ? "" : "opacity-40 grayscale"}`}
    />
  );
}
