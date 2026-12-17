// รันทั้งแอปในเครื่อง: npm run dev  ใช้ Postgres จำลองใน .data ไม่ต้องสมัครอะไร
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { handle } from "../lib/handler.js";
const db = await PGlite.create(process.env.FIT_DATA || ".data"), port = Number(process.env.PORT) || 3000;
const query = async (t, p) => (await db.query(t, p)).rows;
const TYPE = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png" };
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:" + port);
  try {
    const f = normalize(url.pathname);
    if (f !== "/" && TYPE[extname(f)]) { const b = await readFile(join("public", f)).catch(() => null); if (b) return res.writeHead(200, { "content-type": TYPE[extname(f)] + ";charset=utf-8" }).end(b); }
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await handle(new Request(url, { method: req.method, body: req.method === "POST" ? Buffer.concat(chunks) : undefined }), query);
    res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { console.error(e); res.writeHead(500).end(); }
}).listen(port, () => console.log("เปิด http://localhost:" + port));
