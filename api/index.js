import { handle } from "../lib/handler.js";
import { query } from "../lib/db.js";
export const GET = req => handle(req, query);
export const POST = GET;
