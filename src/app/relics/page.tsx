import type { Metadata } from "next";
import { Suspense } from "react";
import { RelicPlanner } from "./relic-planner";

export const metadata: Metadata = {
  title: "คลัง Relic — Sword x Staff",
};

export default function RelicsPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">คลัง Relic</h1>
        <p className="text-sm text-muted">
          เลือก relic ที่มีแล้ว ระบบจะบอกว่าควรใช้ผลไม้โชคชะตาที่โซนไหน และควรเปิดการ์ดสีไหนของอาณาจักรไหน
        </p>
      </div>
      <Suspense fallback={<p className="rounded-2xl border border-panel-border bg-panel p-6 text-muted">กำลังโหลดคลัง relic…</p>}>
        <RelicPlanner />
      </Suspense>
    </div>
  );
}
