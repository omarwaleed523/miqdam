import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPhone } from "../lib/phone.ts";

test("Arabic and Persian digits become 0-9", () => {
  assert.equal(cleanPhone("٠١٠ ١٢٣٤-٥٦٧٨"), "01012345678");
  assert.equal(cleanPhone("۰۱۲۳۴۵۶۷۸۹۰"), "01234567890");
  assert.equal(cleanPhone(undefined), "");
});
