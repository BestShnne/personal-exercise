// ใช้: npm run preview -- my-plan.json   ได้ preview.html ไฟล์เดียว เปิดในเบราว์เซอร์ได้เลย
import { writeFileSync } from "node:fs";
import { planFrom, read } from "./load.mjs";
const p = planFrom(process.argv[2] || "public/sample-plan.json"), js = f => "<script>" + read("public/" + f).replaceAll("</script", "<\\/script") + "</script>";
writeFileSync("preview.html", '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ตัวอย่างแอป</title><style>' + read("public/app.css") + '</style></head><body><div id="app"></div><script>PREVIEW=true;PLAN=' + JSON.stringify(p).replaceAll("<", "\\u003c") + "</script>" + ["exercises.js", "plan.js", "core.js", "ui.js"].map(js).join("") + "</body></html>");
console.log("สร้าง preview.html แล้ว");
