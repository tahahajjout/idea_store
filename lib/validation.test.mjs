// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cartLineSchema } from "./validation.ts";

const line = { handle: "knit-sweater", size: "One size", color: "#9A9A94", qty: 1 };

test("normal cart line passes", () => assert.ok(cartLineSchema.safeParse(line).success));
test("Arabic size passes", () => assert.ok(cartLineSchema.safeParse({ ...line, size: "مقاس واحد" }).success));
test("newline in a field is rejected (log forging)", () => {
  assert.equal(cartLineSchema.safeParse({ ...line, handle: "x\n[checkout] fake" }).success, false);
  assert.equal(cartLineSchema.safeParse({ ...line, size: "M\r" }).success, false);
});
