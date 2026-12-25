import { test } from "node:test";
import assert from "node:assert/strict";
import { canDelete, summarize, toCsv } from "../lib/admin.ts";

const order = (o: object) => ({ created_at: "2026-12-25T10:00:00Z", items: '[{"kind":"bottle","slug":"miqdam","size":"10ml","qty":2}]',
  total: 100, zone: "cairo", method: "cod", payment_status: "on_delivery", status: "new", phone: "01000000000", ...o });

test("sales leave out cancelled, failed and unfinished orders; days follow Cairo", () => {
  const s = summarize([
    order({}), order({ total: 300, payment_status: "paid", created_at: "2026-12-24T22:30:00Z" }), // 00:30 on the 25th in Cairo
    order({ status: "cancelled" }), order({ payment_status: "failed" }), order({ payment_status: "pending" }),
    order({ created_at: "2026-12-01T10:00:00Z" }),
  ], 7, new Date("2026-12-25T12:00:00Z"));
  assert.deepEqual([s.sales, s.orders, s.average, s.collected, s.cancelled], [400, 2, 200, 300, 1]);
  assert.equal(s.daily.length, 7);
  assert.deepEqual(s.daily[6], { day: "2026-12-25", sales: 400, orders: 2 });
  assert.deepEqual(s.products, [["Miqdam · 10ml", 4]]);
});
test("no orders gives zeros", () => assert.equal(summarize([], 30).average, 0));
test("csv disarms formulas and escapes quotes", () => {
  const csv = toCsv([order({ name: '=HYPERLINK("x")' })]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(csv.includes('"010 00000000"'));
});
test("orders with possible money attached cannot be deleted", () => {
  assert.ok(canDelete(order({ status: "cancelled" })));
  for (const p of ["paid", "to_verify", "pending"]) assert.ok(!canDelete(order({ status: "cancelled", payment_status: p })));
  assert.ok(!canDelete(order({})));
});
