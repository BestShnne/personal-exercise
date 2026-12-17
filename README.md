# แอปออกกำลังกายส่วนตัวที่ AI จัดแผนให้

วาง Prompt เดียวใน ChatGPT, Claude หรือ Gemini แล้ว AI จะถามเป้าหมาย อุปกรณ์ และเวลาของคุณ จัดแผน ทำหน้าตัวอย่าง และพาติดตั้งเป็นแอปบนหน้าจอโฮม iPhone ข้อมูลอยู่ในฐานข้อมูลของคุณเอง ใช้แผนฟรีได้ทั้งหมด

<img src="docs/screenshot.png" alt="หน้าแผนวันนี้ หน้าจับเวลาพัก และปฏิทิน" width="720">

## เริ่มใช้

1. เปิด [PROMPT.md](PROMPT.md) กดปุ่มคัดลอก (Copy raw file)
2. วางในแชทใหม่ของ AI ที่คุณใช้ แล้วส่ง
3. ตอบคำถาม 2 รอบ ดูหน้าตัวอย่าง และบอกว่าตกลง
4. ติดตั้งตามด้านล่าง ใช้แค่บัญชี Vercel ซึ่งสมัครฟรีด้วยอีเมล ไม่ต้องใส่บัตร และไม่ต้องมีบัญชี GitHub
5. เปิดเว็บใน Safari วางแผนที่ AI ให้มา แล้วเพิ่มลงหน้าจอโฮม

## ติดตั้งบน Vercel

1. โหลด **[my-fit.zip](https://github.com/BestShnne/personal-exercise/releases/download/app/my-fit.zip)**
2. ลากไปวางที่ [vercel.com/drop](https://vercel.com/drop) ตั้งชื่อโปรเจกต์ แล้วกด Deploy
3. เปิดโปรเจกต์ > Storage > Create Database > Neon เลือกแผน Free และ Region Singapore แล้วต่อกับโปรเจกต์
4. Deployments > ••• > Redeploy แล้วเปิดที่อยู่แบบสั้นตรง Domains เช่น `my-fit.vercel.app`

**ถ้ามีบัญชี GitHub อยู่แล้ว** ปุ่มนี้รวมทุกข้อไว้ในครั้งเดียว และสร้างสำเนาของโค้ดใน GitHub ของคุณให้ด้วย

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FBestShnne%2Fpersonal-exercise&project-name=my-fit&repository-name=my-fit&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22neon%22%2C%22productSlug%22%3A%22neon%22%2C%22protocol%22%3A%22storage%22%7D%5D)

## แอปทำอะไรได้

- บอกว่าวันนี้ฝึกท่าอะไร กี่เซ็ต น้ำหนักเท่าไร พร้อมภาพท่า วิธีทำ และคลิป YouTube
- จับเวลาพักให้เองหลังจบเซ็ต และจับเวลาท่าที่ต้องค้าง
- บันทึกตอนไม่มีเน็ตได้ และใช้หลายเครื่องโดยข้อมูลไม่ทับกัน
- คัดลอกผล 14 วันไปให้ AI ปรับแผน แล้ววางคำตอบกลับในแอป ไม่ต้องแก้โค้ด

## รู้ไว้ก่อนใช้

- แอปไม่มีรหัสผ่าน ใช้ลิงก์ลับที่มี `/k/` แทน ใครมีลิงก์ก็เห็นและแก้ข้อมูลได้ อย่าแชร์
- นาฬิกาเตือนเฉพาะตอนเปิดแอปอยู่
- AI แบบแชทส่วนใหญ่กดติดตั้งแทนไม่ได้ คุณต้องกดปุ่มเองตามที่ AI บอก
- แผนฟรีของ Vercel ใช้ได้เฉพาะงานส่วนตัวที่ไม่ใช่เชิงพาณิชย์
- ไม่ใช่คำแนะนำทางการแพทย์ ถ้ามีโรคประจำตัว ตั้งครรภ์ เพิ่งคลอด หรือเคยเจ็บหน้าอก ให้ถามแพทย์ก่อน
- คลิปเป็นของเจ้าของช่องบน YouTube แอปแค่ใส่ลิงก์ไว้

## ถ้ามีปัญหา

| อาการ | วิธีแก้ |
| --- | --- |
| ขึ้นว่า "ยังไม่ได้ต่อฐานข้อมูล" | ทำข้อ 3 และ 4 ของการติดตั้งอีกครั้ง แอปจะเห็นฐานข้อมูลหลัง Redeploy เท่านั้น |
| เปิดเว็บแล้วขอให้ล็อกอิน Vercel | ใช้ที่อยู่แบบสั้นตรง Domains เช่น `my-fit.vercel.app` ไม่ใช่แบบยาว |
| ลืมลิงก์ลับ | ใน Vercel เปิดโปรเจกต์ > Storage > ฐานข้อมูล > Query รัน `SELECT v FROM fit_meta` ลิงก์คือ `https://ที่อยู่แอป/k/ค่าที่ได้/` |
| แผนใช้ไม่ได้ | คัดลอกข้อความที่แอปแจ้งไปให้ AI แก้ |

## สำหรับนักพัฒนา

HTML, CSS และ JavaScript ล้วน กับเซิร์ฟเวอร์ Hono ตัวเล็ก ไม่มีขั้นตอน build รันในเครื่องได้โดยไม่ต้องสมัครอะไร

```bash
npm install
npm run dev     # http://localhost:3000 พร้อม Postgres จำลอง
npm test
```

โครงสร้างไฟล์และกติกาอยู่ใน [AGENTS.md](AGENTS.md) รูปแบบแผนอยู่ใน [docs/plan-format.md](docs/plan-format.md)

## English

A personal workout tracker for the iPhone Home Screen. Paste [PROMPT.md](PROMPT.md) into any AI chat; it interviews you, writes a plan as JSON, and walks you through a free Vercel and Neon deploy. No GitHub account needed. The app's interface is in Thai.

## License

[MIT](LICENSE)
