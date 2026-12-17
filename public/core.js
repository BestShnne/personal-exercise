// ฐานข้อมูลในเครื่อง การซิงก์ และนาฬิกา (ไม่มีส่วนแสดงผล)
self.PREVIEW = !!self.PREVIEW;
addEventListener("error", e => { if (!e.message) return; const d = document.createElement("pre"); d.className = "err"; d.textContent = "ส่งข้อความนี้ให้ AI ช่วยแก้: " + e.message + " (" + String(e.filename).split("/").pop() + ":" + e.lineno + ")"; document.body.append(d); });
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
// ใช้วันที่ตามเครื่องเสมอ ห้ามใช้ toISOString กับเวลาปัจจุบัน เพราะก่อน 7 โมงเช้าไทยจะได้วันเมื่อวาน
const ymd = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

const DB = {
  rec: {}, dirty: {}, since: 0, name: PREVIEW ? "fit-preview" : "fit" + document.baseURI.replace(location.origin, ""),
  load() { try { Object.assign(this, JSON.parse(localStorage.getItem(this.name) || "{}")); } catch {} },
  save() { try { localStorage.setItem(this.name, JSON.stringify({ rec: this.rec, dirty: this.dirty, since: this.since })); } catch {} },
  get(id) { const r = this.rec[id]; return r ? r.data : null; },
  list(prefix) { return Object.keys(this.rec).filter(k => k.startsWith(prefix) && this.rec[k].data).sort().map(k => ({ id: k, day: k.split(":")[1], ...this.rec[k].data })); },
  set(id, data) { const old = this.rec[id]; this.rec[id] = { id, ts: Math.max(Date.now(), old ? old.ts + 1 : 0), data }; this.dirty[id] = 1; this.save(); clearTimeout(this.t); this.t = setTimeout(() => this.sync(), 600); },
  // ส่งเฉพาะที่เปลี่ยน แล้วรวมกับของเครื่องอื่นทีละรายการ รายการที่ใหม่กว่าชนะ
  async sync() {
    if (PREVIEW) return this.status("preview");
    if (this.busy) { this.again = 1; return; }
    this.busy = 1; this.status("sync");
    try {
      const send = Object.keys(this.dirty).map(id => this.rec[id]).slice(0, 500);
      if (send.length) { const r = await fetch("data", { method: "POST", body: JSON.stringify(send) }); if (!r.ok) throw 0; for (const x of send) if (this.rec[x.id].ts === x.ts) delete this.dirty[x.id]; }
      const r = await fetch("data?since=" + this.since); if (!r.ok) throw 0;
      const j = await r.json(); let changed = 0;
      for (const x of j.rows) { const l = this.rec[x.id]; if (!l || x.ts > l.ts) { this.rec[x.id] = x; changed = 1; } }
      this.since = j.now - 5000; this.save(); this.status("ok");
      if (changed && self.onData) onData();
    } catch { this.status("offline"); }
    this.busy = 0; if (this.again) { this.again = 0; this.sync(); }
  },
  status(s) { this.state = s; if (self.onStatus) onStatus(s); }
};

const plan = () => PREVIEW ? self.PLAN : DB.get("plan");
const importPlan = text => {
  const p = mergePlan(plan(), parsePlan(text)), e = checkPlan(p);
  if (e.length) throw Error(e.join("\n"));
  if (PREVIEW) self.PLAN = p; else DB.set("plan", p);
};

const summary = () => {
  const t = ymd(), p = plan(), L = [], N = {};
  for (let i = -13; i <= 0; i++) { const d = addDays(t, i), y = DB.get("day:" + d), g = DB.list("log:" + d + ":"); if (y || g.length) L.push(d + " " + JSON.stringify({ ...y, logs: g.map(x => [x.id.split(":")[2], x.sets]) })); }
  for (let i = 1; i <= 7; i++) N[addDays(t, i)] = planDay(p, addDays(t, i));
  return "นี่คือผลออกกำลังกาย 14 วันล่าสุดของฉัน ช่วยวิเคราะห์สั้น ๆ แล้วปรับแผน 7 วันข้างหน้า\nตอบแผนเป็น JSON ก้อนเดียวรูปแบบ {\"days\":{\"YYYY-MM-DD\":{\"t\":\"ชื่อวัน\",\"min\":40,\"items\":[[\"idท่า\",เซ็ต,\"ครั้งหรือวินาที\",พักวินาที,\"โน้ต\",น้ำหนักกก]]}}} เพื่อให้ฉันวางกลับในแอป\nใช้ id ท่าจากรายการนี้เท่านั้น: " + Object.keys({ ...LIB, ...p.ex }).join(", ") + "\nเป้าหมาย: " + p.goal + "\nข้อจำกัด: " + (p.limits || "-") + "\nร่างกาย: " + JSON.stringify(DB.list("body:").slice(-6).map(({ id, ...x }) => x)) + "\nผล:\n" + (L.join("\n") || "ยังไม่มี") + "\nแผน 7 วันเดิม: " + JSON.stringify(N);
};

// นับจากเวลาจบจริง จึงไม่เพี้ยนเมื่อเครื่องหน่วงหรือสลับแอป
const Timer = {
  start(sec, label, done) {
    this.stop(); this.end = Date.now() + sec * 1000; this.label = label; this.done = done;
    try { if (navigator.audioSession) navigator.audioSession.type = "transient"; this.ac = this.ac || new (self.AudioContext || self.webkitAudioContext)(); this.ac.resume(); } catch {}
    this.lock(); this.id = setInterval(() => this.tick(), 200); this.tick();
  },
  lock() { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(w => { if (this.id) this.wl = w; else w.release(); }).catch(() => {}); },
  add(s) { this.end += s * 1000; this.tick(); },
  tick() { const left = Math.max(0, Math.ceil((this.end - Date.now()) / 1000)); if (self.onTimer) onTimer(left, this.label); if (!left) { const f = this.done; this.stop(); this.beep(); if (f) f(); } },
  stop() { clearInterval(this.id); this.id = 0; this.done = null; if (this.wl) { this.wl.release(); this.wl = null; } if (self.onTimer) onTimer(null); },
  beep() { try { [0, .25, .5].forEach(t => { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g); g.connect(this.ac.destination); o.start(this.ac.currentTime + t); o.stop(this.ac.currentTime + t + .15); }); } catch {} }
};

DB.load();
if (!PREVIEW && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
addEventListener("online", () => DB.sync());
document.addEventListener("visibilitychange", () => { if (!document.hidden) { DB.sync(); if (Timer.id) { Timer.lock(); Timer.tick(); } } });
setTimeout(() => DB.sync(), 50);
