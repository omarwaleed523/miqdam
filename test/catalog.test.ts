import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { PRODUCTS } from "../lib/catalog.ts";
import { DISC, GROUND, boldVars, score } from "../lib/bold.ts";

test("one perfume per boldness, in order, each with its pictures", () => {
  assert.deepEqual(PRODUCTS.map((p) => p.bold), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(new Set(PRODUCTS.map((p) => p.slug)).size, 10);
  for (const { bold } of PRODUCTS) for (const f of [`${bold}`, `${bold}-0`, `${bold}-6`, `${bold}-12`]) assert.ok(existsSync(`public/b/${f}.webp`), f);
});
test("the page and the pictures use the same grounds and discs", () => {
  const list = (name: string) => readFileSync("tools/bottle.py", "utf8").match(new RegExp(`^${name} = \\[(.+)\\]`, "m"))![1].split(",").map((x) => x.trim().replaceAll("'", ""));
  assert.deepEqual(list("GROUND"), GROUND);
  assert.deepEqual(list("DISC").map(Number), DISC);
});
test("boldness stays in range at both ends", () => {
  assert.deepEqual([score([1, 1, 1, 1]), score([2, 3, 2, 3]), score([4, 4, 4, 4])], [1, 6, 10]);
  const [a, b] = [boldVars(1), boldVars(10)] as Record<string, unknown>[];
  assert.deepEqual([a["--w"], a["--wd"], a["--r"], b["--w"], b["--wd"], b["--r"]], [100, 100, "0.165", 900, 50, "3.000"]);
});
