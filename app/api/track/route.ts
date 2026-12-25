import { db, dbAvailable } from "@/lib/db.ts";
import { cleanPhone } from "@/lib/phone.ts";

export async function POST(req: Request) {
  if (!dbAvailable()) return Response.json({ error: "unavailable" }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const [o] = await db("select code,status,payment_status,total,created_at from orders where code=$1 and phone=$2",
    [String(b.code ?? "").trim().toUpperCase(), cleanPhone(b.phone)]);
  return o ? Response.json(o) : Response.json({ error: "not_found" }, { status: 404 });
}
