# 🦊 ElysiaJS + Bun Demonstration Workspace (ElysiaTest)

เอกสารนี้รวบรวมโครงสร้าง วัตถุประสงค์ และวิธีการใช้งานของโปรเจกต์ `ElysiaTest` เพื่อความสะดวกในการพัฒนาต่อและใช้อ้างอิงบริบทในภายหลัง

---

## 🎯 วัตถุประสงค์ของโปรเจกต์ (Project Objective)
โปรเจกต์นี้ถูกสร้างขึ้นเพื่อเป็นพื้นที่เรียนรู้และทดสอบประสิทธิภาพความเร็วระดับสูงของเฟรมเวิร์ก **ElysiaJS** ทำงานร่วมกับ **Bun** ในการสร้าง Web APIs ที่ปลอดภัยผ่านประเภทข้อมูล (Type Safety), จัดเก็บข้อมูลถาวรด้วยฐานข้อมูล, ตรวจสอบประเภทข้อมูลขาเข้าผ่าน Schema, แนะนำคู่มือภาษาไทย และระบบทำ Integration tests ในตัว

---

## 💻 เทคโนโลยีที่ใช้งาน (Tech Stack)
* **Runtime**: Bun v1.3.14 (เร็วกว่า Node.js พร้อมระบบ Hot-reload และ Test runner ในตัว)
* **Backend Framework**: ElysiaJS (เฟรมเวิร์กประสิทธิภาพสูงแบบ Bun-first)
* **Database**: Bun Native SQLite (ใช้งานฐานข้อมูล `db.sqlite` แบบถาวรโดยไม่ต้องติดตั้ง Library นอก)
* **Type Validation**: Sinclair TypeBox (ผ่านโมดูล `t` ของ Elysia)
* **Auto OpenAPI Document**: `@elysiajs/swagger` (สร้างหน้าทดลองยิง API อัตโนมัติ)
* **Type Sharing**: `@elysiajs/eden` (แชร์ Types ฝั่ง backend ไปใช้งานฝั่ง client/frontend)

---

## 📁 โครงสร้างโปรเจกต์ (Directory Structure)
```bash
ElysiaTest/
├── db.sqlite           # ไฟล์ฐานข้อมูล SQLite สำรองข้อมูลถาวร
├── package.json        # กำหนดสคริปต์รันและ Dependencies
├── tsconfig.json       # ตั้งค่าคอมไพเลอร์ TypeScript
├── context.md          # เอกสารอธิบายโครงการ (ไฟล์นี้)
└── src/
    ├── index.ts        # ไฟล์หลักในการจัดตั้งเซิร์ฟเวอร์ Elysia, เส้นทาง API และ SQL Query
    ├── index.test.ts   # ชุดตรวจสอบ API Integration tests ด้วยระบบ "bun test"
    ├── client.ts       # สคริปต์จำลอง Eden Client ดึง/ส่งข้อมูล API แบบ Type-safe
    ├── dashboard.html  # หน้าหลักแดชบอร์ดคอนโซล (Glassmorphic Dark UI)
    └── guide.html      # หน้าสรุปประโยชน์และวิธีการสอนใช้งาน Elysia (ภาษาไทย)
```

---

## 🌐 เส้นทางและสิทธิ์เข้าถึง APIs (Endpoints)

| Route (URL) | Method | Tags | รายละเอียดการทำงาน |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | UI | หน้าหลักแสดงผลแดชบอร์ดนักพัฒนาและระบบ Live Logger |
| `/guide` | `GET` | UI | หน้าสรุปเนื้อหาคลังความรู้เกี่ยวกับ Elysia + Bun ภาษาไทย |
| `/swagger` | `GET` | System | แดชบอร์ด Swagger OpenAPI สำหรับทดสอบ APIs แบบโต้ตอบได้ |
| `/api/status` | `GET` | System | เช็กสถานะระบบ เช่น RAM ที่ใช้, Uptime, และสถานะ SQLite |
| `/api/todos` | `GET` | Todos | ดึงรายการงานทั้งหมดจากตารางฐานข้อมูล SQLite |
| `/api/todos` | `POST` | Todos | เพิ่มงานใหม่ (มีการเช็ก Schema บังคับส่งข้อความห้ามว่าง) |
| `/api/todos/:id/toggle` | `POST` | Todos | สลับสถานะของงานว่าทำเสร็จแล้วหรือยัง |
| `/api/todos/:id` | `DELETE` | Todos | ลบรายการงานออกจากฐานข้อมูล SQLite |
| `/api/chat` | `GET` | Chat | ดึงข้อความในกระดานสนทนาทั้งหมดขึ้นมาแสดงผล |
| `/api/chat` | `POST` | Chat | ส่งข้อความสนทนาใหม่ (มีการเช็ก Schema บังคับชื่อผู้ใช้และข้อความ) |

---

## 🚀 คำสั่งควบคุมเซิร์ฟเวอร์ (Commands)

ใช้รันคำสั่งเหล่านี้ผ่านเทอร์มินัลในโฟลเดอร์โปรเจกต์:

* **เปิดเซิร์ฟเวอร์โหมดพัฒนา (Watch-mode)**:
  ```bash
  bun run dev
  ```
  *(เซิร์ฟเวอร์จะเปิดทำงานที่พอร์ต `http://localhost:3000` โดยจะรีสตาร์ตตัวเองทันทีเมื่อเซฟไฟล์โค้ด)*

* **สั่งทดสอบ Integration Tests**:
  ```bash
  bun test
  ```
  *(สั่งรันตัวเช็กทดสอบ 6 หัวข้อการทำงานของ APIs เพื่อหาบั๊ก จุด Error และ HTTP Status code)*

* **รันจำลอง Eden Client ยิง API**:
  ```bash
  bun run src/client.ts
  ```
  *(ตรวจสอบการทำงานดึงข้อมูลประเภท Type-safety ใน Console)*
