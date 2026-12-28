import { test } from "node:test";
import assert from "node:assert/strict";
import { roofEstimate } from "../src/lib/calc/roofing.js";

test("44 by 30 gable keeps pitch precision through waste", () => {
  const roof = roofEstimate({ lengthFt: 44, widthFt: 30, rise: 6, wastePct: 10 });
  assert.equal(roof.squaresWithWaste, 16.23);
  assert.equal(roof.bundles, 49);
});

test("four 369 sq ft planes use three fewer bundles when pooled", () => {
  // Zero pitch keeps the supplied area equal to the measured surface.
  const order = lengthFt => roofEstimate({ lengthFt, widthFt: 9, rise: 0, wastePct: 10 });
  assert.equal(order(164).squaresWithWaste, 16.24);
  assert.equal(order(164).bundles, 49);
  assert.equal(order(41).squaresWithWaste, 4.06);
  assert.equal(order(41).bundles * 4, 52);
});
