// Run: npm test  (Node strips the TypeScript types of filters.ts itself)
import { test } from "node:test";
import assert from "node:assert/strict";
import { matches, emptyFilters, filtersFromParams, filtersToParams } from "./filters.ts";

const hoodie = { price: 549, colors: ["#582900", "#C9B29B"], sizes: ["S", "M"], type: "sweatshirts" };
const cap = { price: 149, colors: ["#845A4A"], sizes: ["One size"], type: "accessories" };
const f = (over) => ({ ...emptyFilters(), ...over });

test("no filters match everything", () => {
  assert.ok(matches(hoodie, emptyFilters()));
  assert.ok(matches(cap, emptyFilters()));
});

test("OR inside a group, AND across groups", () => {
  assert.ok(matches(hoodie, f({ price: ["under-200", "400-600"] })));
  assert.ok(!matches(cap, f({ price: ["400-600"] })));
  assert.ok(matches(hoodie, f({ size: ["M"], color: ["#C9B29B"] })));
  assert.ok(!matches(hoodie, f({ size: ["M"], type: ["accessories"] })));
});

test("bucket edges: min inclusive, max exclusive", () => {
  assert.ok(matches({ ...cap, price: 200 }, f({ price: ["200-400"] })));
  assert.ok(!matches({ ...cap, price: 200 }, f({ price: ["under-200"] })));
  assert.ok(matches({ ...cap, price: 9999 }, f({ price: ["600-plus"] })));
});

test("URL round trip drops unknown and duplicate values", () => {
  const allowed = f({ size: ["S", "M"], type: ["sweatshirts"], price: ["400-600"], color: ["#582900"] });
  const parsed = filtersFromParams(new URLSearchParams("size=M&size=M&size=XXL&type=<script>&price=400-600"), allowed);
  assert.deepEqual(parsed, f({ size: ["M"], price: ["400-600"] }));
  assert.equal(filtersToParams(parsed).toString(), "price=400-600&size=M");
});
