# FMS Tracer – หน้าเว็บกลาง (รพ.พญาไท 2)

หน้าเว็บบนโดเมน Vercel ที่พาไปยังระบบ FMS Tracer เดิมซึ่งทำงานบน Google Apps Script

| เส้นทาง | ใช้ทำอะไร |
|---|---|
| `/` | หน้าเลือกงาน |
| `/upload` | บันทึกประเด็น แนบรูป เปลี่ยนสถานะ |
| `/dashboard` | Dashboard ที่อ่านจาก Google Sheet |

ข้อมูลและรูปภาพยังอยู่ใน Google Sheet และ Google Drive ไม่มีการเก็บข้อมูลไว้บน Vercel หรือใน repository นี้
ซอร์สโค้ดฝั่ง Apps Script (`Code.gs`) ไม่ได้อยู่ใน repository นี้

## การนำขึ้นเว็บ

เมื่อ `public/` หรือ `vercel.json` บน branch `main` เปลี่ยน GitHub Actions (`.github/workflows/deploy.yml`) จะนำเว็บขึ้น Vercel และตรวจลิงก์ให้
สั่งเองได้ที่แท็บ **Actions → Deploy to Vercel → Run workflow**

การล็อกอิน Vercel ใช้ได้ 2 วิธี ถ้ามี secret `VERCEL_TOKEN` ระบบจะใช้วิธีที่ 1 ก่อน

1. **Token:** GitHub → Settings → Secrets and variables → Actions → secret ชื่อ `VERCEL_TOKEN` ต้องเปลี่ยนก่อนวันหมดอายุ และห้ามใส่ในโค้ดหรือแชต
2. **OIDC (ไม่ต้องเก็บ token):** Vercel → Settings → Build and Deployment → OIDC Policies

## การดูแล

- แก้ข้อความหน้าแรก: `public/index.html`
- ถ้า URL ของ Apps Script เปลี่ยน: แก้ `destination` ทั้งสองจุดใน `vercel.json`
- เมื่อแก้ Apps Script ให้ Deploy แบบ **Manage deployments → Edit → New version** เพื่อคง URL เดิม
- ห้ามใส่รหัสผ่าน token ข้อมูลผู้ป่วย หรือไฟล์ข้อมูลจากชีตใน repository
- ถ้าหน้าเว็บนี้ขัดข้อง ใช้ลิงก์เดิมได้: `tinyurl.com/fms-tracer-upload` และ `tinyurl.com/fms-pp2-live`
