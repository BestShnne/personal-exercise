// หน้าจอทั้งหมดของแอป
{
  let view = "today", day = ymd(), open = null, kgs = {};
  const REST = "พัก";
  $("#app").innerHTML = `<main id="m"></main><div id="tm" role="timer"><div class="row sp"><div><div id="tl"></div><b id="tn"></b></div><div class="row"><button data-a="plus">+15 วิ</button><button data-a="skip">จบ</button></div></div></div>
  <nav>${[["today", "วันนี้"], ["cal", "ปฏิทิน"], ["stat", "สถิติ"], ["more", "ตั้งค่า"]].map(x => `<button data-v="${x[0]}">${x[1]}</button>`).join("")}</nav>`;
  const thai = d => new Date(utc(d)).toLocaleDateString("th", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const ex = id => exOf(plan(), id);
  const logOf = id => DB.get("log:" + day + ":" + id) || { sets: [] };
  const lastKg = id => { const a = DB.list("log:").filter(x => x.id.endsWith(":" + id) && x.day <= day).flatMap(x => x.sets).filter(s => s && s.kg); return a.length ? a[a.length - 1].kg : ex(id).kg ?? ""; };
  const amount = (x, r) => x.type !== "time" ? r + " ครั้ง" : r >= 120 ? Math.round(r / 6) / 10 + " นาที" : r + " วินาที";
  const clip = x => x.yt ? "https://www.youtube.com/watch?v=" + x.yt : "https://www.youtube.com/results?search_query=" + encodeURIComponent(x.q || x.n);

  const views = {
    setup() {
      return `<h1>วางแผนของคุณที่นี่</h1><p>คัดลอกแผน (ข้อความ JSON) ที่ AI ให้มา แล้ววางในช่องนี้</p><textarea id="imp" rows="8" aria-label="แผนจาก AI"></textarea><p class="row"><button class="pri" data-a="import">ใช้แผนนี้</button><button data-a="sample">ลองแผนตัวอย่าง</button></p><p class="msg" id="imsg" role="status"></p>`;
    },
    today() {
      const p = planDay(plan(), day), D = DB.get("day:" + day) || {};
      let h = `<div class="row sp"><button data-a="prev" aria-label="วันก่อน">‹</button><span class="mut">${thai(day)}</span><button data-a="next" aria-label="วันถัดไป">›</button></div>`;
      if (!p) { const s = plan().start, e = plan().end; return h + `<h1>${day < s ? "แผนพร้อมแล้ว" : "จบแผนแล้ว"}</h1><p>${day < s ? "เริ่ม" + thai(s) : "แผนจบ" + thai(e) + " คัดลอกผลในหน้าตั้งค่าไปขอแผนใหม่จาก AI ได้เลย"}</p><button class="pri" data-a="goto" data-d="${day < s ? s : e}">${day < s ? "ดูวันแรกของแผน" : "ดูวันสุดท้าย"}</button>`; }
      h += `<h1>${esc(p.t)}</h1><p class="mut">${p.phase ? esc(p.phase) + " สัปดาห์ที่ " + p.weekNo + " · " : ""}${p.min ? "ประมาณ " + esc(p.min) + " นาที" : "ให้ร่างกายซ่อมตัวเอง"}</p>`;
      for (const [id, sets, reps, rest, nt, pkg] of p.items || []) {
        const x = ex(id), L = logOf(id), kg = kgs[day + id] ?? (L.sets.some(Boolean) ? lastKg(id) : pkg ?? lastKg(id));
        h += `<section class="card"><div class="row sp"><div class="pic">${PICS[x.pic] || PICS.stretch}</div><div class="grow"><h2>${esc(x.n)}</h2><span class="mut">${esc(x.th)} · ${+sets} × ${esc(amount(x, reps))}</span></div></div>
        ${nt ? `<p>${esc(nt)}</p>` : ""}
        ${open === id ? `<p>${esc(x.why)}</p><ul>${(x.cues || []).map(c => `<li>${esc(c)}</li>`).join("")}</ul>${(x.avoid || []).length ? `<p><b>ระวัง</b> ${x.avoid.map(esc).join(", ")}</p>` : ""}${x.easy ? `<p><b>แบบง่าย</b> ${esc(x.easy)}</p>` : ""}` : ""}
        <p class="row"><button data-a="info" data-id="${esc(id)}" aria-expanded="${open === id}">วิธีทำ</button><a class="btn" target="_blank" rel="noopener" href="${esc(clip(x))}">${x.yt ? "ดูคลิป" : "ค้นคลิป"}</a></p>
        ${x.load ? `<p><label>น้ำหนักต่อลูก (กก.)<input inputmode="decimal" id="kg-${esc(id)}" value="${esc(kg)}"></label></p>` : ""}
        <div class="row">${Array.from({ length: +sets }, (_, i) => `<button class="set ${L.sets[i] ? "on" : ""}" data-a="set" data-id="${esc(id)}" data-i="${i}" data-r="${esc(reps)}" data-s="${esc(rest)}" aria-label="เซ็ต ${i + 1}">${L.sets[i] ? "✓" : x.type === "time" ? "▶" : ""} ${i + 1}</button>`).join("")}</div></section>`;
      }
      return h + `<section class="card"><h2>${D.done ? "บันทึกวันนี้แล้ว" : "จบวัน"}</h2><div class="row"><label>ใช้เวลา (นาที)<input id="d-min" inputmode="numeric" value="${esc(D.min ?? p.min)}"></label><label>เหนื่อย 1-10<input id="d-rpe" inputmode="numeric" value="${esc(D.rpe)}"></label></div><p><label>โน้ต<input id="d-note" value="${esc(D.note)}"></label></p><button class="pri" data-a="done">${D.done ? "บันทึกใหม่" : "ทำครบแล้ว"}</button></section>`;
    },
    cal() {
      const p = plan(); let s = p.start; while (new Date(utc(s)).getUTCDay() !== 1) s = addDays(s, -1);
      let h = `<h1>ปฏิทิน</h1><p class="mut">${esc(p.goal)}</p><div class="cal">${["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"].map(x => `<div class="mut" style="text-align:center">${x}</div>`).join("")}`;
      for (let d = s; d <= p.end; d = addDays(d, 1)) { const q = planDay(p, d); h += q ? `<button data-a="goto" data-d="${d}" aria-label="${thai(d)}" class="${(DB.get("day:" + d) || {}).done ? "done" : ""} ${q.items && q.items.length ? "" : "rest"} ${d === ymd() ? "now" : ""}">${+d.slice(8)}</button>` : "<i></i>"; }
      return h + "</div>";
    },
    stat() {
      const b = DB.list("body:").filter(x => x.kg), n = DB.list("day:").filter(x => x.done), wk = n.filter(x => x.day > addDays(ymd(), -7)).length, T = DB.get("body:" + ymd()) || {};
      let g = "<p class='mut'>บันทึกน้ำหนักอย่างน้อย 2 วันเพื่อเห็นกราฟ</p>";
      if (b.length > 1) { const v = b.map(x => +x.kg), lo = Math.min(...v) - .5, hi = Math.max(...v) + .5, P = v.map((y, i) => [40 + i * 260 / (v.length - 1), 130 - (y - lo) / (hi - lo) * 100]); g = `<svg class="chart" viewBox="0 0 340 150" role="img" aria-label="น้ำหนักจาก ${v[0]} เป็น ${v[v.length - 1]} กก."><polyline fill="none" stroke="currentColor" stroke-width="2.5" points="${P.join(" ")}"/>${[0, v.length - 1].map(i => `<text x="${P[i][0]}" y="${P[i][1] - 8}" text-anchor="middle" font-size="13" fill="currentColor">${v[i]}</text>`).join("")}</svg>`; }
      return `<h1>${wk} วันใน 7 วันล่าสุด</h1><p class="mut">ทำไปแล้วทั้งหมด ${n.length} วัน</p><section class="card"><h2>น้ำหนักตัว</h2>${g}<div class="row"><label>น้ำหนัก (กก.)<input id="b-kg" inputmode="decimal" value="${esc(T.kg)}"></label><label>ไขมัน (%)<input id="b-fat" inputmode="decimal" value="${esc(T.fat)}"></label></div><p><button class="pri" data-a="body">บันทึกวันนี้</button></p></section>`;
    },
    more() {
      const top = PREVIEW
        ? `<section class="card"><h2>นี่คือหน้าตัวอย่าง</h2><p>ข้อมูลยังไม่ขึ้นฐานข้อมูล เมื่อพอใจแล้ว คัดลอกแผนไปวางในแอปจริงหลังติดตั้ง</p><button class="pri" data-a="planout">คัดลอกแผน</button></section>`
        : `<section class="card"><h2>เปิดในเครื่องอื่น</h2><p>ใช้ที่อยู่เดียวกันได้ทุกเครื่อง แอปไม่มีรหัสผ่าน ใครรู้ที่อยู่นี้ก็เห็นและแก้ข้อมูลได้</p><button data-a="link">คัดลอกลิงก์</button></section>`;
      return `<h1>ตั้งค่า</h1><section class="card"><h2>ให้ AI ปรับแผน</h2><p>1. คัดลอกผลไปวางในแชท AI เดิม</p><button class="pri" data-a="copy">คัดลอกผล 14 วัน</button><p>2. วางคำตอบของ AI ที่นี่</p><textarea id="imp" rows="4" aria-label="แผนจาก AI"></textarea><p><button data-a="import">ใช้แผนนี้</button></p><p class="msg" id="imsg" role="status"></p></section>${top}<p class="mut">สถานะ: <span id="st"></span></p><p class="mut">แอปนี้ไม่ใช่คำแนะนำทางการแพทย์ หยุดทันทีถ้าเจ็บหน้าอก หน้ามืด หรือปวดแปลบ</p>`;
    }
  };
  const render = () => {
    const p = plan(), v = p ? view : "setup", r = document.documentElement.style;
    if (p && p.app) { if (p.app.bg) r.setProperty("--app-bg", p.app.bg); if (p.app.fg) r.setProperty("--app-fg", p.app.fg); }
    $("nav").hidden = !p; $("#m").innerHTML = views[v]();
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v)); onStatus(DB.state);
  };
  self.onStatus = s => { const e = $("#st"); if (e) e.textContent = { ok: "บันทึกลงฐานข้อมูลแล้ว", sync: "กำลังบันทึก", offline: "ออฟไลน์ เก็บไว้ในเครื่องก่อน", preview: "หน้าตัวอย่าง เก็บในเครื่องนี้เท่านั้น" }[s] || ""; };
  self.onData = () => { if (!/INPUT|TEXTAREA/.test(document.activeElement.tagName)) render(); };
  self.onTimer = (left, label) => { $("#tm").style.display = left === null ? "none" : "block"; if (left !== null) { $("#tl").textContent = label; $("#tn").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); } };
  const copy = (t, b) => { const old = b.textContent, say = s => { b.textContent = s; setTimeout(() => { b.textContent = old; }, 2000); }; try { navigator.clipboard.writeText(t).then(() => say("คัดลอกแล้ว"), () => say("คัดลอกไม่ได้")); } catch { say("คัดลอกไม่ได้"); } };
  const val = s => { const v = $(s).value.trim().replace(",", "."); return v === "" || isNaN(v) ? null : +v; };
  const take = async text => {
    const before = JSON.stringify((plan() || {}).app);
    try { importPlan(text); } catch (e) { $("#imsg").textContent = "ใช้ไม่ได้ คัดลอกข้อความนี้ให้ AI แก้:\n" + e.message; return; }
    const first = view === "today"; if (first) day = ymd();
    // ชื่อและสีไอคอนมาจากเซิร์ฟเวอร์ จึงบันทึกก่อนแล้วโหลดหน้าใหม่
    if (!PREVIEW && JSON.stringify(plan().app) !== before) { clearTimeout(DB.t); await DB.sync(); if (DB.state === "ok") return location.reload(); }
    render(); if (!first && $("#imsg")) $("#imsg").textContent = "อัปเดตแผนแล้ว";
  };
  const act = {
    prev() { day = addDays(day, -1); render(); }, next() { day = addDays(day, 1); render(); },
    goto(b) { day = b.dataset.d; view = "today"; render(); scrollTo(0, 0); },
    info(b) { open = open === b.dataset.id ? null : b.dataset.id; render(); },
    set(b) {
      const { id, i, r, s } = b.dataset, key = "log:" + day + ":" + id, x = ex(id), kg = x.load ? val("#kg-" + id) : null;
      const now = () => [...(DB.get(key) || { sets: [] }).sets];
      if (now()[i]) { const a = now(); a[i] = null; DB.set(key, { sets: a }); return render(); }
      const fin = () => { const a = now(); a[i] = kg ? { r, kg } : { r }; DB.set(key, { sets: a }); render(); if (+s) Timer.start(+s, REST); };
      x.type === "time" ? Timer.start(parseInt(r), x.n, fin) : fin();
    },
    done() { DB.set("day:" + day, { done: true, min: val("#d-min"), rpe: val("#d-rpe"), note: $("#d-note").value }); render(); },
    body() { const kg = val("#b-kg"); if (!kg) return; DB.set("body:" + ymd(), { kg, fat: val("#b-fat") }); render(); },
    plus() { Timer.add(15); }, skip() { const f = Timer.label !== REST && Timer.done; Timer.stop(); if (f) f(); },
    copy(b) { copy(summary(), b); }, link(b) { copy(location.origin, b); }, planout(b) { copy(JSON.stringify(plan()), b); },
    import() { take($("#imp").value); },
    async sample() { const p = await (await fetch("/sample-plan.json")).json(), n = utc(p.end) - utc(p.start); p.start = ymd(); p.end = addDays(p.start, n / 864e5); take(JSON.stringify(p)); }
  };
  document.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.v) { view = b.dataset.v; if (view === "today") day = ymd(); render(); scrollTo(0, 0); } else if (act[b.dataset.a]) act[b.dataset.a](b); });
  document.addEventListener("input", e => { if (e.target.id.startsWith("kg-")) kgs[day + e.target.id.slice(3)] = e.target.value; });
  let seen = ymd(); document.addEventListener("visibilitychange", () => { if (!document.hidden && ymd() !== seen) { seen = day = ymd(); render(); } });
  if (PREVIEW && plan() && !planDay(plan(), day)) day = plan().start;
  render();
}
