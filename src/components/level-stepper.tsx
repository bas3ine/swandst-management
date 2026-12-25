"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import { useI18n } from "@/i18n/locale-context";

interface LevelStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  /** Small line under the input, e.g. "must pass 100". */
  note?: ReactNode;
  /** Corner badge, e.g. "Cap". */
  badge?: ReactNode;
  accent?: string;
  large?: boolean;
}

const stepButtonClass =
  "flex size-11 shrink-0 items-center justify-center rounded-lg text-lg font-bold text-muted transition hover:bg-panel hover:text-foreground disabled:opacity-30 md:size-9";

export function LevelStepper({
  label,
  value,
  onChange,
  min = 0,
  max = 999,
  suffix,
  note,
  badge,
  accent,
  large,
}: LevelStepperProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.floor(next)));

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setDraft(text);
    const parsed = Number(text);
    if (text.trim() !== "" && Number.isFinite(parsed)) onChange(clamp(parsed));
  };

  return (
    <div
      className="flex min-w-0 flex-col gap-1 rounded-xl border border-panel-border bg-background/60 p-2"
      style={accent ? { borderColor: `${accent}66` } : undefined}
    >
      <div className="flex items-center justify-between gap-1 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 truncate font-semibold text-muted">
          {accent && <span className="size-2.5 shrink-0 rounded-full" style={{ background: accent }} aria-hidden />}
          {label}
        </span>
        {badge}
      </div>
      <div className="flex items-center">
        <button
          type="button"
          aria-label={t.season.sheet.decrease(label)}
          disabled={value <= min}
          onClick={() => onChange(clamp(value - 1))}
          className={stepButtonClass}
        >
          −
        </button>
        <label className="flex min-w-0 flex-1 items-baseline justify-center">
          <span className="sr-only">{label}</span>
          <input
            type="number"
            inputMode="numeric"
            value={draft ?? String(value)}
            min={min}
            max={max}
            onChange={handleChange}
            onBlur={() => setDraft(null)}
            className={`h-11 w-full min-w-0 [appearance:textfield] md:h-9 bg-transparent text-center font-bold text-foreground outline-none focus:text-accent [&::-webkit-inner-spin-button]:appearance-none ${
              large ? "text-2xl" : "text-lg"
            }`}
          />
          {suffix && <span className="text-xs text-muted">{suffix}</span>}
        </label>
        <button
          type="button"
          aria-label={t.season.sheet.increase(label)}
          disabled={value >= max}
          onClick={() => onChange(clamp(value + 1))}
          className={stepButtonClass}
        >
          +
        </button>
      </div>
      {note && <div className="text-center text-[11px] leading-tight text-muted">{note}</div>}
    </div>
  );
}
