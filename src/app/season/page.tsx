import type { Metadata } from "next";
import { Suspense } from "react";
import { SeasonPlanner } from "./season-planner";

export const metadata: Metadata = {
  title: "คำนวณดาวปฐมภูมิ — Sword x Staff",
};

export default function SeasonPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">คำนวณดาวปฐมภูมิ</h1>
        <p className="text-sm text-muted">
          ใส่เลเวลปัจจุบันและทรัพยากรที่มี/ได้ต่อวัน ระบบจะอัปช่องที่เลเวลต่ำสุดก่อนจนทรัพยากรหมดหรือชนตัน แล้วสรุปคะแนนกับดาวตอนปิดซีซั่น
        </p>
      </div>
      <Suspense fallback={<p className="rounded-2xl border border-panel-border bg-panel p-6 text-muted">กำลังโหลดเครื่องคำนวณ…</p>}>
        <SeasonPlanner />
      </Suspense>
    </div>
  );
}
