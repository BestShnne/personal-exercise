// เส้นทางทั้งหมดของเซิร์ฟเวอร์ รับ Request คืน Response
// ไม่มีรหัสผ่าน ใช้ลิงก์ลับ /k/<กุญแจสุ่ม 122 บิต> แทน กุญแจเก็บในตาราง fit_meta
import { randomUUID } from "node:crypto";
import { icon } from "./icon.js";

const HEAD = { "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex", "x-content-type-options": "nosniff" };
const out = (body, type, status = 200, extra = {}) => new Response(body, { status, headers: { ...HEAD, "content-type": type, ...extra } });
const json = (x, status) => out(JSON.stringify(x), "application/json", status);
const go = to => new Response(null, { status: 303, headers: { ...HEAD, location: to } });
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const note = (html, status = 200) => out('<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>แอปออกกำลังกาย</title><body style="font:18px/1.6 system-ui;padding:48px 24px;text-align:center">' + html, "text/html;charset=utf-8", status);
const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;

const shell = (a, base) => `<!doctype html><html lang="th"><head><meta charset="utf-8"><base href="${base}"><title>${esc(a.name)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${esc(a.name)}"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="${a.bg}"><link rel="apple-touch-icon" sizes="180x180" href="icon.png"><link rel="icon" href="icon.png"><link rel="manifest" href="manifest.json">
<link rel="stylesheet" href="/app.css"></head><body><div id="app"></div>
<script src="/exercises.js"></script><script src="/plan.js"></script><script src="/core.js"></script><script src="/ui.js"></script></body></html>`;

let ready = false;
export async function handle(req, query) {
  const url = new URL(req.url), post = req.method === "POST";
  // vercel.json ส่งเส้นทางเดิมมาใน p
  const path = url.pathname.startsWith("/api") ? "/" + (url.searchParams.get("p") || "") : url.pathname;
  try {
    if (!ready) {
      await query("CREATE TABLE IF NOT EXISTS fit_meta(k text PRIMARY KEY, v text NOT NULL)");
      await query("CREATE TABLE IF NOT EXISTS fit_records(id text PRIMARY KEY, ts double precision NOT NULL, srv double precision NOT NULL, data jsonb)");
      ready = true;
    }
    const readKey = async () => ((await query("SELECT v FROM fit_meta WHERE k='key'"))[0] || {}).v;
    const key = await readKey();

    if (path === "/setup" && post) {
      if (key) return go("/");
      await query("INSERT INTO fit_meta VALUES('key',$1) ON CONFLICT DO NOTHING", [randomUUID().replaceAll("-", "")]);
      return go("/k/" + await readKey() + "/");
    }
    if (path === "/" || path === "") return key
      ? note("แอปนี้ตั้งค่าแล้ว<br>เปิดจากไอคอนบนหน้าจอโฮม หรือจากลิงก์ลับของคุณ")
      // ใช้ปุ่ม POST เพราะแชทบางตัวเปิดลิงก์เองเพื่อทำภาพตัวอย่าง ซึ่งจะแย่งสร้างกุญแจไปก่อน
      : note('<form method="post" action="/setup" onsubmit="this.b.disabled=true"><p>พร้อมแล้ว กดเพื่อสร้างลิงก์ลับของคุณ</p><button name="b" style="font:inherit;padding:14px 28px;border:0;border-radius:12px;background:#17324D;color:#FFC857">เริ่มใช้งาน</button></form>');

    const m = path.match(/^\/k\/([0-9a-f]{32})(?:\/(.*))?$/);
    if (!key || !m || m[1] !== key) return note("ไม่พบหน้านี้", 404);
    const p = m[2] || "", base = "/k/" + key + "/";

    if (p === "data" && post) {
      const body = await req.text();
      if (body.length > 2e6) return json({ error: "ข้อมูลใหญ่เกินไป" }, 413);
      const rows = JSON.parse(body);
      if (!Array.isArray(rows) || rows.some(r => !r || typeof r.id !== "string" || r.id.length > 200 || !Number.isFinite(r.ts))) return json({ error: "รูปแบบข้อมูลผิด" }, 400);
      await query("INSERT INTO fit_records(id,ts,srv,data) SELECT x->>'id',(x->>'ts')::float8,$2::float8,x->'data' FROM jsonb_array_elements($1::jsonb) x ON CONFLICT(id) DO UPDATE SET ts=excluded.ts,srv=excluded.srv,data=excluded.data WHERE excluded.ts>fit_records.ts", [body, Date.now()]);
      return json({ ok: true });
    }
    if (p === "data") {
      const now = Date.now(), rows = await query("SELECT id,ts,data FROM fit_records WHERE srv>=$1::float8", [Number(url.searchParams.get("since")) || 0]);
      return json({ now, rows });
    }

    const a = ((await query("SELECT data->'app' AS app FROM fit_records WHERE id='plan'"))[0] || {}).app || {};
    const app = { name: a.name || "ออกกำลังกาย", bg: hex(a.bg, "#17324D"), fg: hex(a.fg, "#FFC857") };
    if (p === "") return out(shell(app, base), "text/html;charset=utf-8");
    if (p === "icon.png") return out(icon(app.bg, app.fg), "image/png");
    if (p === "manifest.json") return out(JSON.stringify({ name: app.name, short_name: app.name, start_url: base, scope: "/", display: "standalone", background_color: app.bg, theme_color: app.bg, icons: [{ src: base + "icon.png", sizes: "180x180", type: "image/png" }] }), "application/manifest+json");
    return note("ไม่พบหน้านี้", 404);
  } catch (e) {
    if (e.code === "NO_DB") return note("ยังไม่ได้ต่อฐานข้อมูล<br>ใน Vercel เปิดโปรเจกต์นี้ > Storage > เลือก Neon (แผน Free) > Connect<br>แล้วไปที่ Deployments > Redeploy", 500);
    console.error(e);
    return note("ระบบขัดข้อง ลองเปิดใหม่อีกครั้ง<br>ถ้ายังไม่หาย ดูรายละเอียดใน Vercel > Logs", 500);
  }
}
