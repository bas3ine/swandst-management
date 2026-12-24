import Image from "next/image";
import Link from "next/link";
import { ResourceIcon } from "@/components/resource-icon";
import { asset } from "@/lib/asset";
import { RESOURCES } from "@/lib/season";

const MENUS = [
  {
    href: "/relics",
    title: "คลัง Relic",
    body: "กดเลือก relic ที่มีแบบหน้าสมุดภาพในเกม แล้วให้ระบบจัดอันดับว่าควรใช้ผลไม้โชคชะตาที่โซนไหน และควรเปิดการ์ดสีไหนของอาณาจักรไหนถึงคุ้มสุด กรองตามธาตุและออปชันได้",
    icons: ["/relics/61001.webp", "/relics/62001.webp", "/relics/63001.webp"],
  },
  {
    href: "/season",
    title: "คำนวณดาวปฐมภูมิ",
    body: "ใส่เลเวลเครื่องสวมใส่ สกิล สัตว์เลี้ยง ช่อง relic และทรัพยากรที่มี/ได้ต่อวัน แล้วดูคะแนน ดาวตอนปิดซีซั่น ต้นทุนต่อเลเวล และแต้มต่อเลเวล",
    icons: [RESOURCES.rawOre.icon, RESOURCES.essence.icon, RESOURCES.blueSand.icon],
  },
] as const;

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl font-bold">ตัวช่วยจัดการทรัพยากร Sword x Staff</h1>
        <p className="mt-1 text-muted">เลือกเมนูที่ต้องการ ข้อมูลทั้งหมดเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        {MENUS.map((menu) => (
          <Link
            key={menu.href}
            href={menu.href}
            className="group rounded-2xl border border-panel-border bg-panel p-5 transition-colors hover:border-accent"
          >
            <div className="mb-3 flex gap-2">
              {menu.icons.map((src) =>
                src.startsWith("/relics/") ? (
                  <Image key={src} src={asset(src)} alt="" width={44} height={44} unoptimized className="h-auto" />
                ) : (
                  <ResourceIcon key={src} src={src} label="" size={40} />
                ),
              )}
            </div>
            <h2 className="text-lg font-semibold group-hover:text-accent">{menu.title}</h2>
            <p className="mt-1 text-sm text-muted">{menu.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
