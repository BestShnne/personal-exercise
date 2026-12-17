// จุดเข้าบน Vercel ใช้ Hono เพื่อให้ Vercel รู้จักแอปนี้เองเมื่อลากไฟล์ไปวาง ไฟล์ใน public/ ถูกเสิร์ฟแยกให้อยู่แล้ว
import { Hono } from "hono";
import { handle } from "./lib/handler.js";
import { query } from "./lib/db.js";
const app = new Hono();
app.all("*", c => handle(c.req.raw, query));
export default app;
