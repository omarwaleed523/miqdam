import { db } from "@/lib/db.ts";
import { verifyTransaction } from "@/lib/paymob.ts";

export async function POST(req: Request) {
  const secret = process.env.PAYMOB_HMAC_SECRET;
  const body = await req.json().catch(() => null);
  const hmac = new URL(req.url).searchParams.get("hmac") ?? "";
  if (!secret || body?.type !== "TRANSACTION" || !verifyTransaction(body.obj, hmac, secret))
    return new Response("rejected", { status: 401 });
  const t = body.obj;
  // Match on order.id, which the signature covers.
  const [o] = await db("select code,total from orders where paymob_order_id=$1 and method='paymob'", [String(t.order?.id)]);
  if (!o) return new Response("unknown order", { status: 404 });
  const paid = t.success === true && t.pending === false && !t.is_voided && !t.is_refunded && !t.is_auth &&
    t.currency === "EGP" && Number(t.amount_cents) === o.total * 100;
  if (paid) await db("update orders set payment_status='paid' where code=$1", [o.code]);
  else if (!t.pending) await db("update orders set payment_status='failed' where code=$1 and payment_status='pending'", [o.code]);
  return new Response("ok");
}
