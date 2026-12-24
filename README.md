# fofaWeb

เว็บไซต์คณะศิลปกรรมศาสตร์ มศว — static site (webpack) ต่อข้อมูลกับ Strapi (headless CMS)

## 1. วิธีรันโปรเจกต์

```bash
npm install          # ครั้งแรกเท่านั้น
npm run build         # build ครั้งเดียว -> ออกที่ dist/
npm start              # build + watch (rebuild อัตโนมัติเวลาแก้ src/)
```

เปิดดูผลลัพธ์: **ห้ามเปิดไฟล์ `dist/index.html` หรือ `dist/service/*.html` ตรงๆ ด้วย `file://`** — เปิดไม่ขึ้นแน่นอน เพราะทุกหน้าอ้าง path แบบ absolute (`/service/css/*.css`, `/service/*.bundle.js`) ขึ้นต้นด้วย `/` เวลาเปิดแบบ `file://` เบราว์เซอร์จะไปหาไฟล์ที่ root เครื่อง ไม่ใช่ใน `dist/` ทำให้ css/js โหลดไม่ขึ้นเลย (นี่คืออาการ "เปิดไม่ได้สักที" ที่เจอมาก่อน)

ต้องรัน local server เพื่อให้ path `/service/...` resolve จาก root ของ `dist/` ถูกต้อง:

```bash
cd dist && python3 -m http.server 8080
# แล้วเปิด http://localhost:8080/            (หน้าแรก)
# หรือ    http://localhost:8080/service/network.html เป็นต้น
```

**โครงสร้าง**
- `src/html/*.html` — หน้าเว็บแต่ละหน้า (ต้นฉบับ)
- `src/js/*.js` — โค้ดแต่ละหน้า (1 entry ต่อ 1 หน้า ดู `webpack.config.js`)
- `src/css/*.css` — สไตล์แต่ละหน้า
- `dist/` — ผลลัพธ์หลัง build (gitignore ไว้ ไม่ขึ้น git)

## 2. การเชื่อมข้อมูลกับ Strapi

Strapi instance: `https://healing-deer-4066e16ac3.strapiapp.com`

ทุกหน้าต่อ Strapi แบบ fetch ตรงจาก browser (client-side), hardcode URL ไว้ใน `CONFIG.API_ENDPOINTS` ของแต่ละไฟล์ js — ไม่มี build-time env var

| หน้า | ไฟล์ js | Strapi endpoint ที่ใช้ |
|---|---|---|
| หน้าแรก | `index.js` | `global`, `landing-page`, `global-view`, `views-tracker/track` |
| โครงการและกิจกรรม | `projects.js` | `global`, `project-and-activitie`, `global-view` |
| กิจกรรมบริการวิชาการ (รายละเอียด) | `activity-detail.js` | `global`, `landing-page`, `project-and-activitie`, `global-view` |
| กิจกรรมบริการวิชาการ (วิดีโอ, แท็บ) | `activity-video.js` | `global`, `activity-vdo`, `global-view` |
| งานงบประมาณ | `budget.js` | `global`, `download-page`, `global-view` |
| เครือข่ายความร่วมมือ | `network.js` | `global`, `network-partners`, `network-personnels`, `global-view` |

**Single type** (ข้อมูลหน้าเดียว ไม่มี list): `global`, `landing-page`, `activity-vdo`, `download-page`, `global-view`
**Collection type** (หลาย entry): `project-and-activitie`, `network-partners`, `network-personnels`

### 2.1 ถ้าสร้าง content-type ใหม่ใน Strapi แล้ว frontend ดึงไม่ได้ (เจอ 403)

สาเหตุเกือบทุกครั้ง: **ยังไม่เปิด public permission**

วิธีเช็ค:
```bash
curl -s -o /dev/null -w "%{http_code}\n" "https://healing-deer-4066e16ac3.strapiapp.com/api/<ชื่อ-endpoint>"
```
- `200` = เปิดแล้ว ดึงได้
- `403` = content-type มีอยู่จริง แต่ยังไม่เปิดสิทธิ์ public
- `404` = พิมพ์ชื่อ endpoint ผิด หรือยังไม่ได้ publish content-type

วิธีเปิด: Strapi admin → **Settings → Users & Permissions Plugin → Roles → Public** → หา content-type นั้น → ติ๊ก `find` และ `findOne` → **Save**

### 2.2 ชื่อ field ใน Strapi เคสตัวพิมพ์ไม่เหมือนกันทุก content-type — เช็คก่อน map ทุกครั้ง

ห้ามเดาว่า field ชื่อ `Name` หรือ `name` — แต่ละ content-type (และแต่ละคนที่สร้าง) อาจตั้งเคสไม่ตรงกัน ต้อง curl เช็ค response จริงก่อนเขียนโค้ด map:

```bash
curl -s "https://healing-deer-4066e16ac3.strapiapp.com/api/<endpoint>?populate=*" | python3 -m json.tool
```

ตัวอย่างที่เจอจริงในโปรเจกต์นี้:
- `activity-vdo` → field ตัวใหญ่ขึ้นต้น: `Heading`, `Clip`, `YoutubeBlocks` (dynamic zone, `__component`)
- `network-partners` / `network-personnels` → field ตัวเล็กทั้งหมด: `name`, `logo`, `order`, `role`, `category`

### 2.3 Dynamic zone (เช่น `YoutubeBlocks` ใน `activity-vdo`)

ใช้สำหรับ "เพิ่ม block ใหม่ได้เรื่อยๆ" โดยไม่ต้องแก้ schema — frontend filter ด้วย `__component` แล้วอ่านตามลำดับ index (`blocks[0]`, `blocks[1]`, ...) อย่าลืม handle กรณี block ยังไม่ถูกเพิ่ม (index นั้นเป็น `undefined`) ด้วย `?? []` หรือ `?.`

### 2.4 Empty state เวลายังไม่มีข้อมูล

ทุกหน้าที่ดึงจาก collection type ควรมี fallback เป็น array ว่าง (`|| []`) และโชว์ข้อความ "ยังไม่มีข้อมูลในขณะนี้" แทนการปล่อยพื้นที่ว่างเปล่า (ดูตัวอย่างใน `network.js` / `network.css` class `.network-empty-state`, `.network-page-empty`)

## 3. Checklist เวลาเพิ่ม content-type ใหม่ใน Strapi แล้วอยากต่อกับหน้าเว็บ

1. เพื่อนสร้าง collection/single type ใน Strapi + ใส่ field ที่ต้องการ
2. เปิด public permission (`find`/`findOne`) ตามข้อ 2.1
3. ใส่ entry จริงอย่างน้อย 1 รายการ เพื่อเช็ค response shape จริง (ข้อ 2.2)
4. แก้ `CONFIG.API_ENDPOINTS` ในไฟล์ `src/js/<หน้านั้น>.js` เพิ่ม endpoint ใหม่
5. แก้ render function ให้ map field ตามเคสจริงที่เช็คได้
6. เพิ่ม empty state (ข้อ 2.4) เผื่อข้อมูลยังไม่ครบ
7. `npm run build` เช็ค error
8. `git add` เฉพาะไฟล์ `src/` ที่แก้ → commit
