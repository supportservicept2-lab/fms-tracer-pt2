# FMS Tracer – หน้าเว็บกลาง (รพ.พญาไท 2)

เว็บแอป https://fms-tracer-pt2.vercel.app หน้าเว็บทั้งหมดอยู่ใน repository นี้และเปิดใช้บน Vercel
ข้อมูลและรูปภาพยังอยู่ใน Google Sheet และ Google Drive โดยใช้ Google Apps Script เดิมเป็นตัวอ่านและบันทึก

| เส้นทาง | ใช้ทำอะไร | ไฟล์ |
|---|---|---|
| `/` | หน้าเลือกงาน | `public/index.html` |
| `/upload` | บันทึกประเด็น แนบรูป เปลี่ยนสถานะ | `public/upload/index.html` |
| `/dashboard` | Dashboard อ่านชีตสด | `public/dashboard/index.html` |

## การเชื่อมต่อข้อมูล

```
หน้าเว็บบน Vercel (app.js) ↔ หน้าเปล่าใน Apps Script (bridge.js) ↔ ชีตและ Drive
```

- `public/app.js` เปิดหน้า `…/exec?sheet=__bridge` ในกรอบที่มองไม่เห็น แล้วส่งคำสั่งผ่าน `postMessage`
- `public/bridge.js` รับคำสั่งจาก `https://fms-tracer-pt2.vercel.app` เท่านั้น และเฉพาะฟังก์ชันที่อยู่ในรายการ `ALLOW`
- การตรวจสิทธิ์และการบันทึกจริงอยู่ที่ Apps Script (`รหัส.gs`) ซึ่งไม่ได้อยู่ใน repository นี้
- หน้าเปล่าอยู่ในไฟล์ `fms-tracer-upload-page.html` ใน Google Drive (เงื่อนไข `__bridge` ใกล้หัวไฟล์) **ถ้าอัปโหลดไฟล์นี้ใหม่ ต้องคงส่วนนี้ไว้ ไม่เช่นนั้นเว็บจะเชื่อมข้อมูลไม่ได้**
- ถ้าเปลี่ยนโดเมน: แก้ `SITE` ใน `bridge.js` ถ้า URL ของ Apps Script เปลี่ยน: แก้ `EXEC` ใน `app.js`

## การนำขึ้นเว็บ

**สถานะ: ยังไม่อัปเดตอัตโนมัติ** การแก้โค้ดบน GitHub ยังไม่ทำให้เว็บเปลี่ยน ต้องนำขึ้น Vercel แยกต่างหาก

สิ่งที่ค้าง: GitHub Actions (`.github/workflows/deploy.yml`) ยังไม่ได้รับสิทธิ์จาก Vercel เมื่อตั้งสิทธิ์แล้ว
ให้ทดสอบที่แท็บ **Actions → Deploy to Vercel → Run workflow** ถ้าผ่าน จึงเปิด `push` ในไฟล์นั้นกลับมา

การล็อกอิน Vercel ใช้ได้ 2 วิธี ถ้ามี secret `VERCEL_TOKEN` ระบบจะใช้วิธีที่ 1 ก่อน

1. **Token:** GitHub → Settings → Secrets and variables → Actions → secret ชื่อ `VERCEL_TOKEN` ต้องเปลี่ยนก่อนวันหมดอายุ และห้ามใส่ในโค้ดหรือแชต
2. **OIDC (ไม่ต้องเก็บ token):** Vercel → Settings → Build and Deployment → OIDC Policies

## หน้าเดิมใน Apps Script (ลิงก์สำรอง)

ลิงก์เดิม (`tinyurl.com/fms-tracer-upload`, `tinyurl.com/fms-pp2-live`) ยังใช้ได้ แต่เป็นหน้าเว็บคนละชุดกับบน Vercel แก้ที่หนึ่งแล้วอีกที่ไม่เปลี่ยนตาม

`apps-script/theme-form.html` (หน้าบันทึก) และ `apps-script/theme-dashboard.html` (Dashboard) เปลี่ยนเฉพาะการแสดงผลและเมนู
ไม่แตะโค้ดบันทึกข้อมูล Dashboard เป็นแบบผู้บริหาร: ภาพรวม งานที่ต้องเร่ง แนวโน้ม และรายการประเด็น
"งานที่ต้องเร่ง" คือประเด็นที่ยังไม่ปิดซึ่งเสี่ยงสูงหรือเกินกำหนด ช่องกำหนดที่มีแค่ชื่อเดือน (เช่น Oct) นับเป็นวันสิ้นเดือนนั้นหลังรอบตรวจ

หน้าเว็บของลิงก์เดิมถูกอ่านจาก **ไฟล์ HTML ใน Google Drive** (โฟลเดอร์เดียวกับชีต "สรุปประเด็น Tracer FMS (Live)") ไม่ใช่จากไฟล์ HTML ใน Apps Script
ระบบใช้ไฟล์ล่าสุดที่ชื่อ `fms-tracer-upload-page.html` (หน้าบันทึก) และ `fms-tracer-dashboard-page.html` (Dashboard) จึงไม่ต้อง Deploy เมื่อแก้หน้าตา

วิธีแก้หน้าของลิงก์เดิม: ดาวน์โหลดไฟล์ล่าสุด แก้ แล้วอัปโหลดกลับโฟลเดอร์เดิมเป็นไฟล์ใหม่ **ชื่อเดิม** โดยเก็บไฟล์เก่าไว้ ต้องคงบรรทัดนี้ไว้เหนือ `</body>` ไม่เช่นนั้นธีมจะหาย

```html
<script src="https://fms-tracer-pt2.vercel.app/theme.js"></script>
```

`public/theme.js` รวมธีมทั้งสองหน้าและเลือกให้เอง ถ้าโหลดไม่ได้ หน้าเว็บจะกลับไปใช้หน้าตาเดิมและยังบันทึกได้
วิธีย้อนกลับ: ย้ายไฟล์ล่าสุดของหน้านั้นใน Google Drive ลงถังขยะ ระบบจะกลับไปใช้ไฟล์ก่อนหน้า
ถ้า Dashboard มีดีไซน์ผู้บริหารในตัวอยู่แล้ว (`<style id="x-exec">`) ไฟล์นี้จะไม่ทับดีไซน์ แก้เฉพาะการสร้าง PDF กราฟแนวโน้มบนมือถือ และช่องตัวเลขที่ล้นขอบ
ข้อควรระวัง: ไฟล์นี้ทำงานในหน้าบันทึกจริง ให้สิทธิ์แก้ repository และโปรเจกต์ Vercel เฉพาะผู้ดูแลระบบ

## การดูแล

- แก้ข้อความหน้าแรก: `public/index.html`
- เมื่อแก้โค้ดฝั่งเซิร์ฟเวอร์ (`.gs`) ให้ Deploy แบบ **Manage deployments → Edit → New version** เพื่อคง URL เดิม
- repository นี้เป็นสาธารณะ ห้ามใส่รหัสผ่าน token ข้อมูลผู้ป่วย หรือข้อมูลจากชีต รวมถึงชุดข้อมูลสำรองใน Dashboard (`SNAPSHOT` ต้องว่างเสมอ)
- ถ้าหน้าเว็บนี้ขัดข้อง ใช้ลิงก์เดิมได้: `tinyurl.com/fms-tracer-upload` และ `tinyurl.com/fms-pp2-live`
