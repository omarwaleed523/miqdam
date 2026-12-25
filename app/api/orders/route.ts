import { randomBytes } from "node:crypto";
import { db, dbAvailable } from "@/lib/db.ts";
import { parseItems, quote } from "@/lib/pricing.ts";
import { ZONES, type Zone } from "@/lib/catalog.ts";
import { cleanPhone } from "@/lib/phone.ts";
import { createIntention, paymobEnabled } from "@/lib/paymob.ts";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!dbAvailable()) return fail("unavailable", 503);
  const b = await req.json().catch(() => null);
  if (!b) return fail("invalid");
  const name = text(b.name, 80), phone = cleanPhone(text(b.phone, 20)), email = text(b.email, 120);
  const city = text(b.city, 60), address = text(b.address, 300), notes = text(b.notes, 300), zone = b.zone as Zone;
  const method = text(b.method, 10), ref = text(b.instapayRef, 60);
  if (name.length < 3) return fail("name");
  if (!/^01[0125]\d{8}$/.test(phone)) return fail("phone");
  if (!Object.hasOwn(ZONES, zone) || !city || address.length < 8) return fail("address");
  if (!["cod", "instapay", "paymob"].includes(method)) return fail("method");
  if (method === "instapay" && (!process.env.INSTAPAY_ADDRESS || ref.length < 4)) return fail("instapay");
  if (method === "paymob" && !paymobEnabled()) return fail("method");

  let items;
  try { items = parseItems(b.items); } catch { return fail("cart"); }
  const q = quote(items, zone);

  const [{ n }] = await db("select count(*)::int as n from orders where phone=$1 and payment_status<>'paid' and created_at > now() - interval '1 hour'", [phone]);
  if (n >= 5) return fail("too_many", 429);

  const code = "MQ-" + Array.from(randomBytes(8), (x) => ALPHABET[x % 32]).join("");
  const key = randomBytes(18).toString("base64url");
  const paymentStatus = method === "cod" ? "on_delivery" : method === "instapay" ? "to_verify" : "pending";
  await db(
    `insert into orders (code,name,phone,email,zone,city,address,notes,items,subtotal,discount,shipping,total,method,payment_status,instapay_ref,access_key)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
    [code, name, phone, email, zone, city, address, notes, JSON.stringify(items), q.subtotal, q.discount, q.shipping, q.total, method, paymentStatus, method === "instapay" ? ref : "", key]);

  const page = `/order/${code}?k=${key}`;
  if (method !== "paymob") return Response.json({ redirect: page });
  const siteUrl = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : new URL(req.url).origin)).replace(/\/$/, "");
  try {
    const i = await createIntention({ code, total: q.total, name, phone, email, address, city, siteUrl, returnUrl: siteUrl + page });
    await db("update orders set paymob_order_id=$1 where code=$2", [i.orderId, code]);
    return Response.json({ redirect: i.url });
  } catch (e) {
    console.error("paymob intention failed", (e as Error).message);
    await db("update orders set status='cancelled', payment_status='failed' where code=$1", [code]);
    return fail("payment", 502);
  }
}
