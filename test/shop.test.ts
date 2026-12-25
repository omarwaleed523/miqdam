import { test } from "node:test";
import assert from "node:assert/strict";
import { parseItems, quote } from "../lib/pricing.ts";
import { signTransaction, verifyTransaction } from "../lib/paymob.ts";

test("trio discount and free shipping", () => {
  const items = parseItems([{ kind: "bottle", slug: "miqdam", size: "80ml", qty: 3 }]);
  assert.deepEqual(quote(items, "upper"), { subtotal: 2250, discount: 300, shipping: 0, total: 1950 });
});
test("small order pays shipping; client price is ignored", () => {
  const items = parseItems([{ kind: "bottle", slug: "miqdam", size: "10ml", qty: 1, price: 1 }]);
  assert.equal(quote(items, "cairo").total, 250);
});
test("bad carts are rejected", () => {
  for (const bad of [[], [{ kind: "bottle", slug: "x", size: "80ml", qty: 1 }], [{ kind: "bottle", slug: "miqdam", size: "50ml", qty: 1 }], [{ kind: "bottle", slug: "miqdam", size: "toString", qty: 1 }],
    [{ kind: "bottle", slug: "miqdam", size: "80ml", qty: -1 }], [{ kind: "set", slugs: ["miqdam"], qty: 1 }]])
    assert.throws(() => parseItems(bad));
});
test("tampered payment callback is rejected", () => {
  const obj = { amount_cents: 100, success: false, order: { id: 7 }, source_data: {} };
  const mac = signTransaction(obj, "s");
  assert.ok(verifyTransaction(obj, mac, "s"));
  assert.ok(!verifyTransaction({ ...obj, success: true }, mac, "s"));
});
