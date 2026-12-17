// อ่านและตรวจแผน ใช้ร่วมกันทั้งในแอป เซิร์ฟเวอร์ และสคริปต์
{
  const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const utc = s => { const a = String(s).split("-").map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); };
  const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s) && new Date(utc(s)).toISOString().slice(0, 10) === s;
  const addDays = (s, n) => new Date(utc(s) + n * 864e5).toISOString().slice(0, 10);
  const weekOf = (p, d) => Math.floor((utc(d) - utc(p.start)) / 6048e5) + 1;
  // AI บางตัวส่ง cues/avoid มาเป็นข้อความเดียวแทนรายการ ให้รับได้ทั้งสองแบบ
  const list = v => Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
  const exOf = (p, id) => { const x = { ...LIB[id], ...(p.ex || {})[id] }; return { ...x, cues: list(x.cues), avoid: list(x.avoid) }; };

  const planDay = (p, d) => {
    if (!p) return null;
    if (p.days && p.days[d]) return p.days[d];
    if (d < p.start || d > p.end) return null;
    const w = weekOf(p, d), f = p.phases.find(x => w >= x.from && w <= x.to);
    return f ? { phase: f.name, weekNo: w, ...f.week[DAYS[new Date(utc(d)).getUTCDay()]] } : null;
  };

  // ดึง JSON ออกจากข้อความที่ AI ตอบ แม้มีคำพูดหรือ ``` ครอบอยู่
  const parsePlan = text => {
    const a = text.indexOf("{"), b = text.lastIndexOf("}");
    if (a < 0 || b < a) throw Error("ไม่พบ JSON ในข้อความ");
    return JSON.parse(text.slice(a, b + 1));
  };

  // รวมแผนบางส่วน (เช่นมีแค่ days) เข้ากับแผนเดิม
  const mergePlan = (o, n) => ({ ...o, ...n, app: { ...(o || {}).app, ...n.app }, ex: { ...(o || {}).ex, ...n.ex }, days: { ...(o || {}).days, ...n.days } });

  // คืนรายการข้อผิดพลาด ถ้าว่างแปลว่าใช้ได้
  const checkPlan = p => {
    const E = [], bad = m => E.length < 12 && E.push(m);
    if (!p || typeof p !== "object") return ["แผนต้องเป็น JSON object"];
    if (!isDate(p.start) || !isDate(p.end)) return ["start และ end ต้องเป็นวันที่แบบ YYYY-MM-DD"];
    if (p.end < p.start) return ["end ต้องไม่ก่อน start"];
    if (p.app) {
      if (p.app.name && (String(p.app.name).length > 20)) bad("app.name ยาวเกิน 20 ตัวอักษร");
      for (const k of ["bg", "fg"]) if (p.app[k] && !/^#[0-9a-f]{6}$/i.test(p.app[k])) bad("app." + k + " ต้องเป็นสีแบบ #RRGGBB");
    }
    const day = (d, at) => {
      if (!d || typeof d !== "object") return bad(at + " ไม่มีข้อมูล (วันพักใส่ {\"t\":\"พัก\",\"min\":0,\"items\":[]})");
      if (!d.t) bad(at + " ไม่มีชื่อวัน (t)");
      if (!Array.isArray(d.items)) return bad(at + " ไม่มี items");
      for (const i of d.items) {
        if (!Array.isArray(i)) { bad(at + " items ต้องเป็น array"); continue; }
        const x = exOf(p, i[0]);
        if (!x.n) { bad(at + " ไม่รู้จักท่า \"" + i[0] + "\""); continue; }
        if (!(i[1] >= 1 && i[1] <= 12)) bad(at + " " + i[0] + " จำนวนเซ็ตต้องเป็น 1-12");
        if (!(parseInt(i[2]) > 0)) bad(at + " " + i[0] + " ช่องที่ 3 ต้องขึ้นต้นด้วยตัวเลข");
        if (!(Number(i[3]) >= 0)) bad(at + " " + i[0] + " เวลาพักต้องเป็นตัวเลขวินาที");
      }
    };
    if (!Array.isArray(p.phases) || !p.phases.length) return [...E, "ไม่มี phases"];
    for (const f of p.phases) for (const k of DAYS) day((f.week || {})[k], (f.name || "phase") + "/" + k);
    for (let w = 1; w <= weekOf(p, p.end); w++) if (!p.phases.some(f => w >= f.from && w <= f.to)) bad("สัปดาห์ที่ " + w + " ไม่มี phase ครอบคลุม");
    for (const [d, v] of Object.entries(p.days || {})) { if (!isDate(d)) bad("days มีวันที่ผิดรูปแบบ: " + d); day(v, d); }
    for (const [id, x] of Object.entries(p.ex || {})) {
      const y = exOf(p, id);
      if (!y.n || !["reps", "time"].includes(y.type)) bad("ท่าใหม่ \"" + id + "\" ต้องมี n และ type เป็น reps หรือ time");
      if (x.yt && !/^[\w-]{11}$/.test(x.yt)) bad("yt ของ \"" + id + "\" ต้องเป็นรหัสคลิป 11 ตัวอักษร");
    }
    return E;
  };
  Object.assign(globalThis, { utc, addDays, planDay, parsePlan, mergePlan, checkPlan, exOf });
}
