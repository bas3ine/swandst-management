import Image from "next/image";
import { asset } from "@/lib/asset";

interface ResourceIconProps {
  src: string;
  label: string;
  size?: number;
}

export function ResourceIcon({ src, label, size = 24 }: ResourceIconProps) {
  return (
    <Image
      src={asset(src)}
      alt={label}
      title={label}
      width={size}
      height={size}
      unoptimized
      className="inline-block shrink-0 rounded-full"
    />
  );
}
