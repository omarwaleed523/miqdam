import { createHmac, timingSafeEqual } from "node:crypto";
// Built from community documentation. Verify with TEST keys before going live.
const BASE = "https://accept.paymob.com";

export const paymobEnabled = () =>
  !!(process.env.PAYMOB_SECRET_KEY && process.env.PAYMOB_PUBLIC_KEY && process.env.PAYMOB_INTEGRATION_IDS && process.env.PAYMOB_HMAC_SECRET);

export async function createIntention(o: {
  code: string; total: number; name: string; phone: string; email: string; address: string; city: string; siteUrl: string; returnUrl: string;
}) {
  const [first, ...rest] = o.name.split(/\s+/);
  const res = await fetch(`${BASE}/v1/intention/`, {
    method: "POST",
    headers: { Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      amount: o.total * 100,
      currency: "EGP",
      payment_methods: process.env.PAYMOB_INTEGRATION_IDS!.split(",").map((x) => Number(x.trim())),
      items: [{ name: `Order ${o.code}`, amount: o.total * 100, quantity: 1, description: "Order" }],
      billing_data: {
        first_name: first, last_name: rest.join(" ") || first, phone_number: o.phone, email: o.email || "na@example.com",
        street: o.address, city: o.city, country: "EG", state: o.city, apartment: "NA", floor: "NA", building: "NA",
        shipping_method: "NA", postal_code: "NA",
      },
      special_reference: o.code,
      notification_url: `${o.siteUrl}/api/paymob/webhook`,
      redirection_url: o.returnUrl,
    }),
  });
  const data = await res.json().catch(() => ({}));
  const orderId = data.intention_order_id;
  if (!res.ok || !data.client_secret || !orderId) throw new Error(`paymob ${res.status}`);
  return {
    orderId: String(orderId),
    url: `${BASE}/unifiedcheckout/?publicKey=${encodeURIComponent(process.env.PAYMOB_PUBLIC_KEY!)}&clientSecret=${encodeURIComponent(data.client_secret)}`,
  };
}

const FIELDS = ["amount_cents", "created_at", "currency", "error_occured", "has_parent_transaction", "id", "integration_id",
  "is_3d_secure", "is_auth", "is_capture", "is_refunded", "is_standalone_payment", "is_voided", "order.id", "owner", "pending",
  "source_data.pan", "source_data.sub_type", "source_data.type", "success"];

export function signTransaction(obj: any, secret: string) {
  const s = FIELDS.map((f) => String(f.split(".").reduce((v, k) => v?.[k], obj))).join("");
  return createHmac("sha512", secret).update(s).digest("hex");
}

export function verifyTransaction(obj: unknown, hmac: string, secret: string) {
  const a = Buffer.from(signTransaction(obj, secret)), b = Buffer.from(hmac);
  return a.length === b.length && timingSafeEqual(a, b);
}
