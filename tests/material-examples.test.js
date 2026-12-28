import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { flooringEstimate } from "../src/lib/calc/flooring.js";
import { fenceEstimate } from "../src/lib/calc/fence.js";
import { paintEstimate } from "../src/lib/calc/paint.js";

test("doorway crosses the ten-carton boundary for Shaw 3060V", () => {
  const boxes = areaSqFt => flooringEstimate({ areaSqFt, sqFtPerBox: 23.69 }).boxes;
  assert.equal(boxes(215), 10);
  assert.equal(boxes(216), 11);
});

test("80 ft fence estimate excludes the gate leaf", () => {
  const r = fenceEstimate({ lengthFt: 80, gates: 1, gateWidthFt: 4 });
  assert.deepEqual([r.fenceLineFt, r.posts, r.rails, r.pickets, r.bags80], [76,12,30,175,21]);
});

test("separate finishes and the four-gallon height threshold", () => {
  const paint = (area, rate) => paintEstimate({ areaSqFt: area * 1.1, coverageSqFtPerGal: rate });
  assert.deepEqual(paint(348,350).paintToBuy, { gallons: 2, quarts: 1 });
  assert.deepEqual(paint(144,350).paintToBuy, { gallons: 1, quarts: 0 });
  const room = inches => paint(60 * (8 + inches / 12) - 30*80/144 - 12 + 225,375);
  assert.deepEqual(room(1).paintToBuy, { gallons: 4, quarts: 0 });
  assert.equal(room(2).paintGallons, 4.03);
});

for (const name of ["tiles", "planks"]) {
  test(name + " CSV covers the full grid and matches the published examples", () => {
    const lines = readFileSync(new URL("../public/studies/" + name + ".csv", import.meta.url), "utf8").trim().split(/\r?\n/).slice(1);
    const counts = new Map();
    const tiles = name === "tiles";
    for (const line of lines) {
      const values = line.split(",").map(Number);
      const [used, , order, short] = values.slice(-4);
      assert.equal(short, Math.max(0, used - order));
      counts.set(values.slice(0,-4).join(","), [used,order,short]);
    }
    assert.equal(counts.size, 3721 * (tiles ? 3 : 1));
    assert.equal(lines.length,counts.size);
    for (let l = 60; l <= 240; l += 3) {
      for (let w = 60; w <= 240; w += 3) {
        for (const suffix of tiles ? [",12,12", ",24,12", ",24,24"] : [""]) {
          assert.ok(counts.has([l,w].join(",") + suffix));
        }
      }
    }
    if (tiles) assert.deepEqual(counts.get("60,75,24,24"), [10,9,1]);
    else {
      assert.deepEqual(counts.get("60,60"), [12,12,0]);
      assert.equal(counts.get("120,144")[0],53);
      assert.equal(counts.get("144,120")[0],55);
    }
  });
}
