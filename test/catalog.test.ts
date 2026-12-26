import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PRODUCTS } from "../lib/catalog.ts";
import { score } from "../lib/bold.ts";

test("one perfume per boldness, in order, each with its pictures", () => {
  assert.deepEqual(PRODUCTS.map((p) => p.bold), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(new Set(PRODUCTS.map((p) => p.slug)).size, 10);
  for (const { bold } of PRODUCTS) for (const f of ["s", "t", "w", "c"].map((k) => k + bold)) assert.ok(existsSync(`public/b/${f}.webp`), f);
  for (let i = 0; i < 36; i++) assert.ok(existsSync(`public/b/o/${i}.webp`), `opening ${i}`);
});
test("boldness stays in range at both ends", () => {
  assert.deepEqual([score([1, 1, 1, 1]), score([2, 3, 2, 3]), score([4, 4, 4, 4])], [1, 6, 10]);
});
