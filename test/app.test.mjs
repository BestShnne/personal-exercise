import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { handle } from "../lib/handler.js";
import { planFrom } from "../scripts/load.mjs";

const { LIB, PICS, checkPlan, mergePlan, parsePlan, planDay } = globalThis;
const sample = () => planFrom("public/sample-plan.json");

test("แผนตัวอย่างทุกไฟล์ใช้ได้", () => { for (const f of ["public/sample-plan.json", "examples/dumbbell-8-weeks.json"]) assert.deepEqual(checkPlan(planFrom(f)), []); });

test("คลังท่าครบทุกช่อง", () => {
  for (const [id, x] of Object.entries(LIB)) {
    assert.ok(x.n && x.th && x.why && x.easy && x.q && x.cues.length && PICS[x.pic], id);
    assert.ok(["reps", "time"].includes(x.type), id);
    if (x.yt) assert.match(x.yt, /^[\w-]{11}$/, id);
  }
});

test("หาแผนของวันถูกทั้งข้ามเดือนและนอกช่วง", () => {
  const p = sample();
  assert.equal(planDay(p, "2027-01-04").t, "ทั้งตัว A");
  assert.equal(planDay(p, "2027-01-31").weekNo, 4);
  assert.equal(planDay(p, "2027-01-03"), null);
  assert.equal(planDay(p, "2027-02-01"), null);
});

test("จับแผนที่ผิดได้", () => {
  const p = sample(); p.phases[0].week.mon.items.push(["nope", 3, "10", 60, ""]); p.phases[1].to = 3;
  const e = checkPlan(p).join(" ");
  assert.match(e, /nope/); assert.match(e, /สัปดาห์ที่ 4/);
  assert.ok(checkPlan({ ...sample(), app: { bg: "red" } }).length);
});

test("อ่าน JSON ที่มีคำพูดครอบ และรวมเฉพาะวันที่เปลี่ยน", () => {
  const n = parsePlan('ได้เลย ```json\n{"days":{"2027-01-05":{"t":"เบา","min":10,"items":[["walk",1,"600",0,""]]}}}\n```');
  const p = mergePlan(sample(), n);
  assert.equal(planDay(p, "2027-01-05").t, "เบา"); assert.equal(planDay(p, "2027-01-06").t, "ทั้งตัว B");
});

test("เซิร์ฟเวอร์: สร้างกุญแจครั้งเดียว กันคนไม่มีกุญแจ และของใหม่ชนะ", async () => {
  const db = await PGlite.create(), q = async (t, p) => (await db.query(t, p)).rows;
  const call = (path, body) => handle(new Request("http://x" + path, body === undefined ? {} : { method: "POST", body }), q);
  assert.match(await (await call("/")).text(), /เริ่มใช้งาน/);
  const base = (await call("/setup", "")).headers.get("location");
  assert.match(base, /^\/k\/[0-9a-f]{32}\/$/);
  assert.equal((await call("/setup", "")).headers.get("location"), "/");
  assert.equal((await call("/k/" + "0".repeat(32) + "/data")).status, 404);
  assert.equal((await call(base.slice(0, -1))).status, 200);
  const put = (ts, v) => call(base + "data", JSON.stringify([{ id: "a", ts, data: { v } }]));
  await put(5, "ใหม่"); await put(3, "เก่า");
  assert.deepEqual((await (await call(base + "data?since=0")).json()).rows, [{ id: "a", ts: 5, data: { v: "ใหม่" } }]);
  assert.equal((await call(base + "data", '[{"id":1}]')).status, 400);
  await call(base + "data", JSON.stringify([{ id: "plan", ts: 1, data: { app: { name: '<b>"x', bg: "#000000", fg: "javascript" } } }]));
  const html = await (await call(base)).text();
  assert.ok(!html.includes("<b>")); assert.match(html, /#000000/);
  const png = Buffer.from(await (await call(base + "icon.png")).arrayBuffer());
  assert.equal(png.readUInt32BE(16), 180);
});

test("จุดเข้าบน Vercel บอกวิธีต่อฐานข้อมูลเมื่อยังไม่มี", async () => {
  delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL;
  const r = await (await import("../index.js")).default.request("/");
  assert.equal(r.status, 500); assert.match(await r.text(), /ยังไม่ได้ต่อฐานข้อมูล/);
});
