// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { variantPrice } from "./format.ts";

const sweater = {
  price: 459,
  variants: [
    { color: "#9A9A94", size: "S", price: 559 },
    { color: "#9A9A94", size: "M", price: 579 },
    { color: "#2B2F33", size: "S", price: 459 },
  ],
};

test("exact colour + size wins", () => assert.equal(variantPrice(sweater, "#9A9A94", "M"), 579));
test("colour only: that colour's lowest price", () => assert.equal(variantPrice(sweater, "#9A9A94"), 559));
test("unknown size falls back to the colour's lowest", () => assert.equal(variantPrice(sweater, "#9A9A94", "XXL"), 559));
test("no variants (demo data): product price", () => assert.equal(variantPrice({ price: 199 }, "#000000", "M"), 199));
