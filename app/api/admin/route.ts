import { cookies } from "next/headers";
import { adminConfigured, checkPassword, isAdmin, newSession } from "@/lib/auth.ts";
import { db } from "@/lib/db.ts";
import { ORDER_STATUS, PAYMENT_STATUS, RANGES, summarize, toCsv } from "@/lib/admin.ts";

const json = (b: unknown, status = 200) => Response.json(b, { status });
const MATCH = `from orders where ($1::text='' or position(lower($1::text) in lower(code||' '||name||' '||phone||' '||city)) > 0)
  and ($2::text='' or status=$2::text) order by created_at desc`;

export async function GET(req: Request) {
  if (!adminConfigured()) return json({ error: "not_configured" }, 503);
  if (!(await isAdmin())) return json({ error: "auth" }, 401);
  const s = new URL(req.url).searchParams;
  if (s.has("days")) {
    const days = RANGES.includes(Number(s.get("days"))) ? Number(s.get("days")) : 30;
    const [rows, [todo]] = await Promise.all([
      db("select created_at,items,total,zone,method,payment_status,status from orders where created_at > now() - $1::int * interval '1 day'", [days]),
      db("select (count(*) filter (where status='new'))::int as fresh, (count(*) filter (where payment_status='to_verify' and status<>'cancelled'))::int as verify from orders"),
    ]);
    return json({ ...summarize(rows, days), todo });
  }
  const filter = [(s.get("q") ?? "").trim(), s.get("status") ?? ""];
  if (s.get("format") === "csv")
    return new Response(toCsv(await db(`select * ${MATCH}`, filter)), { headers: {
      "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"', "Cache-Control": "no-store" } });
  return json(await db(`select code,created_at,name,phone,city,address,notes,items,total,method,payment_status,status,instapay_ref ${MATCH} limit 200`, filter));
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (b?.logout) { (await cookies()).delete("admin"); return json({ ok: true }); }
  if (!checkPassword(String(b?.password ?? ""))) {
    await new Promise((r) => setTimeout(r, 1500));
    return json({ error: "auth" }, 401);
  }
  (await cookies()).set("admin", newSession(), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600 });
  return json({ ok: true });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return json({ error: "auth" }, 401);
  const b = await req.json().catch(() => ({}));
  if (ORDER_STATUS.includes(b.status)) await db("update orders set status=$1 where code=$2", [b.status, b.code]);
  if (PAYMENT_STATUS.includes(b.payment_status)) await db("update orders set payment_status=$1 where code=$2", [b.payment_status, b.code]);
  return json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return json({ error: "auth" }, 401);
  const b = await req.json().catch(() => ({}));
  // Same rule as canDelete(), checked in the query so a payment arriving meanwhile is safe.
  const gone = await db("delete from orders where code=$1 and status='cancelled' and payment_status in ('on_delivery','failed') returning code", [String(b?.code ?? "")]);
  return gone.length ? json({ ok: true }) : json({ error: "not_deletable" }, 409);
}
