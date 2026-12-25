import { describe, type Item } from "./pricing.ts";
import { ZONES, type Zone } from "./catalog.ts";

export const ORDER_STATUS = ["new", "confirmed", "shipped", "delivered", "cancelled"];
export const PAYMENT_STATUS = ["on_delivery", "to_verify", "pending", "paid", "failed"];
export const RANGES = [7, 30, 90];

type Row = Record<string, any>;
/** Cancelled orders only, and never one where money arrived or may still arrive. */
export const canDelete = (o: Row) => o.status === "cancelled" && ["on_delivery", "failed"].includes(o.payment_status);

const cairo = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });

/** Sales = orders that are not cancelled, failed, or still waiting for a card payment. */
export function summarize(rows: Row[], days: number, now = new Date()) {
  const today = Date.parse(cairo.format(now));
  const daily = Array.from({ length: days }, (_, i) =>
    ({ day: new Date(today - (days - 1 - i) * 86400_000).toISOString().slice(0, 10), sales: 0, orders: 0 }));
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const products = new Map<string, number>(), zones = new Map<string, number>(), methods = new Map<string, number>();
  const inc = (m: Map<string, number>, k: string, n: number) => m.set(k, (m.get(k) ?? 0) + n);
  let sales = 0, orders = 0, collected = 0, cancelled = 0;
  for (const o of rows) {
    const d = byDay.get(cairo.format(new Date(o.created_at)));
    if (!d) continue;
    if (o.status === "cancelled") { cancelled++; continue; }
    if (["failed", "pending"].includes(o.payment_status)) continue;
    sales += o.total; orders++; d.sales += o.total; d.orders++;
    if (o.payment_status === "paid") collected += o.total;
    inc(zones, ZONES[o.zone as Zone]?.en ?? o.zone, 1);
    inc(methods, o.method, 1);
    for (const i of JSON.parse(o.items) as Item[]) inc(products, i.kind === "set" ? "Tester set" : describe(i), i.qty);
  }
  const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { sales, orders, average: orders ? Math.round(sales / orders) : 0, collected, cancelled, daily,
    products: top(products), zones: top(zones), methods: top(methods) };
}
export type Stats = ReturnType<typeof summarize>;

export function toCsv(rows: Row[]) {
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    // Customers type these values: a leading = + - @ would run as a formula in Excel.
    return `"${(/^\s*[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  const head = ["code", "date", "name", "phone", "email", "zone", "city", "address", "notes", "items", "subtotal", "discount", "shipping", "total", "method", "payment_status", "status", "instapay_ref"];
  const lines = rows.map((o) => head.map((h) => cell(
    h === "date" ? new Date(o.created_at).toISOString()
    : h === "phone" ? `${o.phone.slice(0, 3)} ${o.phone.slice(3)}` // the space keeps Excel from dropping the leading 0
    : h === "items" ? (JSON.parse(o.items) as Item[]).map((i) => `${i.qty} x ${describe(i)}`).join("; ")
    : o[h])).join(","));
  return "\uFEFF" + [head.join(","), ...lines].join("\r\n"); // BOM: Excel needs it to read Arabic
}
