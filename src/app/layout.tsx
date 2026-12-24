import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sword x Staff — ตัวช่วยเก็บดาวปฐมภูมิ",
  description: "คำนวณทรัพยากร คะแนนดาวปฐมภูมิ และแนะนำจุดเปิด relic สำหรับ Sword x Staff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SiteNav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <footer className="px-4 py-6 text-center text-xs text-muted">
          ข้อมูลเกมจากไฟล์เกม (Relic Inspector), ชื่อไทยจาก tienguides.com, สูตรคะแนนจาก Primostar และ EOG — เป็นข้อมูลชุมชน ไม่ใช่ทางการ
        </footer>
      </body>
    </html>
  );
}
