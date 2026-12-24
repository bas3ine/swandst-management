import { NumberField } from "@/components/number-field";
import { ResourceIcon } from "@/components/resource-icon";
import {
  RESOURCES,
  TRACKS,
  costToTarget,
  formatNumber,
  formatShort,
  trackBase,
  unitCost,
  unitPoints,
  type Projection,
  type SeasonConfig,
  type TrackId,
} from "@/lib/season";

export interface TrackInputs {
  levels: number[];
  owned: number;
  daily: number;
  refills: number;
}

interface TrackPanelProps {
  track: TrackId;
  season: SeasonConfig;
  inputs: TrackInputs;
  days: number;
  budget: number;
  projection: Projection;
  scoreNow: number;
  scoreEnd: number;
  onChange: (inputs: TrackInputs) => void;
}

const TABLE_ROWS = 12;

export function TrackPanel({ track, season, inputs, days, budget, projection, scoreNow, scoreEnd, onChange }: TrackPanelProps) {
  const info = TRACKS[track];
  const resource = RESOURCES[info.resource];
  const base = trackBase(season, track);
  const minLevel = Math.min(...inputs.levels);
  const cap = projection.cappedAt;
  const rowCount = Number.isFinite(cap) ? Math.max(0, Math.min(TABLE_ROWS, cap - minLevel)) : TABLE_ROWS;
  const rows = Array.from({ length: rowCount }, (_, i) => minLevel + i);
  const unit = track === "relic" ? " (4 ช่อง)" : "";

  const setLevel = (index: number, value: number) =>
    onChange({ ...inputs, levels: inputs.levels.map((lv, i) => (i === index ? value : lv)) });
  const setAll = (value: number) => onChange({ ...inputs, levels: inputs.levels.map(() => value) });

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-panel-border bg-panel p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <ResourceIcon src={resource.icon} label={resource.th} size={32} />
          {info.th}
        </h2>
        <div className="text-right text-sm">
          <span className="text-muted">คะแนน </span>
          <span className="font-semibold">{formatNumber(scoreNow)}</span>
          <span className="text-muted"> → ปิดซีซั่น </span>
          <span className="font-semibold text-accent">{formatNumber(scoreEnd)}</span>
        </div>
      </header>

      <div className="flex flex-wrap items-end gap-2">
        {inputs.levels.map((lv, i) => (
          <div key={info.slotLabels[i]} className="w-24">
            <NumberField compact label={info.slotLabels[i]} value={lv} max={999} onChange={(v) => setLevel(i, v)} />
          </div>
        ))}
        <div className="w-28">
          <NumberField compact label="ตั้งทุกช่องเป็น" value={minLevel} max={999} onChange={setAll} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <NumberField
          label={
            <>
              <ResourceIcon src={resource.icon} label={resource.th} size={16} /> {resource.th}ที่มีตอนนี้
            </>
          }
          value={inputs.owned}
          onChange={(owned) => onChange({ ...inputs, owned })}
        />
        <NumberField
          label={<>{resource.th}ที่ได้ต่อวัน (ฟรี)</>}
          value={inputs.daily}
          onChange={(daily) => onChange({ ...inputs, daily })}
        />
        <NumberField
          label={
            <>
              <ResourceIcon src={info.refill.icon} label={info.refill.th} size={16} /> เติม{info.refill.th}/วัน (×
              {formatShort(info.refill.amount)})
            </>
          }
          value={inputs.refills}
          max={10_000}
          onChange={(refills) => onChange({ ...inputs, refills })}
        />
      </div>

      <div className="grid gap-2 rounded-xl bg-background/60 p-3 text-sm sm:grid-cols-2">
        <p>
          <span className="text-muted">ทรัพยากรรวมถึงปิดซีซั่น ({days} วัน): </span>
          <span className="font-semibold">{formatNumber(budget)}</span>
        </p>
        <p>
          <span className="text-muted">เลเวลตอนปิดซีซั่น: </span>
          <span className="font-semibold text-accent">{projection.levels.join(" / ")}</span>
          <span className="text-muted"> (ตัน {Number.isFinite(cap) ? cap : "—"})</span>
        </p>
        <p>
          <span className="text-muted">เหลือ: </span>
          {formatNumber(projection.left)}
          {projection.nextCost !== null && (
            <span className="text-muted"> · ต้องใช้อีก {formatNumber(Math.max(0, projection.nextCost - projection.left))} สำหรับเลเวลถัดไป</span>
          )}
        </p>
        {projection.gold > 0 && (
          <p className="flex items-center gap-1">
            <ResourceIcon src={RESOURCES.gold.icon} label={RESOURCES.gold.th} size={16} />
            <span className="text-muted">ทองที่ต้องใช้ด้วย ≈</span> {formatShort(projection.gold)}
          </p>
        )}
      </div>

      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="py-1 pr-2 font-normal">เลเวล</th>
                <th className="py-1 pr-2 font-normal">ใช้ต่อครั้ง{unit}</th>
                <th className="py-1 pr-2 font-normal">แต้มที่ได้</th>
                <th className="py-1 pr-2 font-normal">ต่อ 1 แต้ม</th>
                <th className="py-1 font-normal">ใช้รวมให้ทุกช่องถึงเลเวลนี้</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lv) => {
                const cost = unitCost(track, lv);
                const points = unitPoints(season, track, lv);
                const reachable = lv < Math.max(...projection.levels);
                return (
                  <tr key={lv} className={`border-t border-panel-border ${reachable ? "text-accent" : ""}`}>
                    <td className="py-1 pr-2">
                      {lv} → {lv + 1}
                    </td>
                    <td className="py-1 pr-2">{formatShort(cost)}</td>
                    <td className="py-1 pr-2">{points > 0 ? `+${points}` : <span className="text-muted">0 (ต่ำกว่า {base})</span>}</td>
                    <td className="py-1 pr-2">{points > 0 ? formatShort(cost / points) : "—"}</td>
                    <td className="py-1">{formatShort(costToTarget(track, inputs.levels, lv + 1))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {info.estimatedBelow !== undefined && minLevel < info.estimatedBelow && (
            <p className="mt-1 text-[11px] text-muted">* ต้นทุนต่ำกว่าเลเวล {info.estimatedBelow} เป็นค่าประมาณ (ยังไม่มีข้อมูลจริง)</p>
          )}
        </div>
      )}
    </section>
  );
}
