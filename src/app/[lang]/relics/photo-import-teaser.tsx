"use client";

import { useI18n } from "@/i18n/locale-context";

export function PhotoImportTeaser() {
  const { t } = useI18n();
  const copy = t.relics.teaser;
  return (
    <section
      className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-dashed border-panel-border bg-panel/60 p-4"
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background text-2xl" aria-hidden>
        📷
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="flex flex-wrap items-center gap-2 font-semibold">
          {copy.title}
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-black">COMING SOON</span>
        </h2>
        <p className="text-xs text-muted">{copy.body}</p>
      </div>
      <button
        type="button"
        disabled
        className="cursor-not-allowed rounded-full border border-panel-border px-4 py-1.5 text-sm text-muted opacity-60"
      >
        {copy.button}
      </button>
    </section>
  );
}
