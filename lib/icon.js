// วาดไอคอนดัมเบล PNG 180x180 ตามสีของแผน (iOS ไม่รับไอคอน SVG)
import { crc32, deflateSync } from "node:zlib";
const S = 180;
export function icon(bg, fg) {
  const rgb = h => Buffer.from(h.slice(1), "hex"), raw = Buffer.alloc((S + 1) * S);
  for (const [x, y, w, h] of [[30, 66, 16, 48], [48, 50, 20, 80], [68, 82, 44, 16], [112, 50, 20, 80], [134, 66, 16, 48]])
    for (let r = y; r < y + h; r++) raw.fill(1, r * (S + 1) + 1 + x, r * (S + 1) + 1 + x + w);
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
  const chunk = (t, d) => { const a = Buffer.concat([Buffer.from(t), d]); return Buffer.concat([u32(d.length), a, u32(crc32(a))]); };
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", Buffer.concat([u32(S), u32(S), Buffer.from([8, 3, 0, 0, 0])])), chunk("PLTE", Buffer.concat([rgb(bg), rgb(fg)])), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
