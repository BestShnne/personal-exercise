// ใช้: npm run check -- my-plan.json
import { planFrom } from "./load.mjs";
const p = planFrom(process.argv[2] || "public/sample-plan.json");
console.log("แผนใช้ได้: " + p.start + " ถึง " + p.end + ", " + p.phases.length + " ช่วง");
