# Sword x Staff — ตัวช่วยเก็บดาวปฐมภูมิ

เว็บแบบ static (Next.js 16, export) มี 2 เมนู:

- **คลัง Relic** (`/relics`) — กดเลือก relic ที่มีแบบหน้าสมุดภาพในเกม แล้วจัดอันดับโซนที่ควรใช้ผลไม้โชคชะตา และการ์ดสี/อาณาจักร/ธาตุที่ควรเปิด กรองตามธาตุและออปชัน และเลือกอาชีพ (เลือกได้หลายอัน) เพื่อดูลำดับสเตตัสที่ควรเน้นแบบใส่สี
- **คำนวณดาวปฐมภูมิ** (`/season`) — ใส่เลเวลและทรัพยากรที่มี/ได้ต่อวัน แล้วดูคะแนน ดาวตอนปิดซีซั่น ต้นทุนต่อเลเวล และแต้มต่อเลเวล

ข้อมูลทั้งหมดเก็บใน `localStorage` ของเบราว์เซอร์เท่านั้น

## พัฒนา

```bash
npm ci
npm run dev
```

## Deploy

push เข้า `main` แล้ว GitHub Actions (`.github/workflows/deploy.yml`) จะ build แบบ static export และ deploy ขึ้น GitHub Pages

## ที่มาของข้อมูล

- ข้อมูล relic, เซ็ต, จุดดรอป: ไฟล์เกมผ่าน Relic Inspector (kakotheris.neocities.org)
- ชื่อไทยและรูป relic: tienguides.com
- สูตรคะแนนดาวปฐมภูมิ: Primostar Calculator และ EOG Star Calculator
- อัตราดรอปผลไม้/การ์ด: Purrwikimania, Prydwen, Compass

เป็นข้อมูลชุมชน ไม่ใช่ข้อมูลทางการ
