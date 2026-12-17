// ต่อ Neon Postgres ผ่าน HTTP ตัวแปรเชื่อมต่อถูกใส่ให้เองตอนกด Deploy
import { neon } from "@neondatabase/serverless";
let sql;
export async function query(text, params = []) {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw Object.assign(Error("no database"), { code: "NO_DB" });
  sql ||= neon(url);
  return sql.query(text, params);
}
