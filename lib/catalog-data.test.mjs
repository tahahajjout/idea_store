// Run: npm test. Guards the demo catalogue against colours the shop filter would list twice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const products = JSON.parse(readFileSync(new URL("../data/products.json", import.meta.url), "utf8"));

test("each colour name has exactly one colour code, in every language", () => {
  for (const locale of ["en", "fr", "ar"]) {
    const codes = new Map();
    for (const p of products)
      for (const c of p.colors) {
        const name = c.name[locale];
        assert.ok(!codes.has(name) || codes.get(name) === c.hex, `${locale}: "${name}" is both ${codes.get(name)} and ${c.hex} (${p.handle})`);
        codes.set(name, c.hex);
      }
  }
});

test("every product photo belongs to one of that product's colours", () => {
  for (const p of products) {
    const hexes = new Set(p.colors.map((c) => c.hex));
    for (const img of p.images) assert.ok(!img.color || hexes.has(img.color), `${p.handle}: ${img.src} has unknown colour ${img.color}`);
  }
});
