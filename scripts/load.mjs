import { readFileSync } from "node:fs";
export const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8");
await import("../public/exercises.js");
await import("../public/plan.js");
export const planFrom = f => { const p = globalThis.parsePlan(readFileSync(f, "utf8")), e = globalThis.checkPlan(p); if (e.length) { console.error("แผนยังใช้ไม่ได้:\n- " + e.join("\n- ")); process.exit(1); } return p; };
