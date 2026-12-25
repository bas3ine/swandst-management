import type { ChangeEvent, ReactNode } from "react";

interface NumberFieldProps {
  label: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  compact?: boolean;
}

export function NumberField({ label, value, onChange, min = 0, max = 10_000_000_000, step = 1, suffix, compact }: NumberFieldProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parsed = Number(event.target.value);
    if (!Number.isFinite(parsed)) return;
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  return (
    <label className={`flex flex-col gap-1 text-xs text-muted ${compact ? "" : "min-w-28"}`}>
      <span className="flex items-center gap-1">{label}</span>
      <span className="flex items-center rounded-lg border border-input-border bg-background focus-within:border-accent">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={handleChange}
          className="w-full min-w-0 bg-transparent px-2.5 py-2.5 text-base text-foreground outline-none sm:py-1.5 sm:text-sm"
        />
        {suffix && <span className="pr-2 text-xs">{suffix}</span>}
      </span>
    </label>
  );
}
