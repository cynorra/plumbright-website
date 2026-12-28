import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { wallpaperEstimate } from "../src/lib/calc/wallpaper.js";
import { drywallEstimate, drywallArea } from "../src/lib/calc/drywall.js";

test("two inches of trim change a 26-strip order by two rolls", () => {
  const room = { wallWidthFt: 46, doors: 1, heightFt: 94 / 12, rollWidthIn: 20.5, rollLengthFt: 33 };
  const standard = wallpaperEstimate(room);
  const longer = wallpaperEstimate({ ...room, trimIn: 6 });
  assert.deepEqual([standard.strips, standard.stripsPerRoll, standard.rolls, standard.remainingIn], [26,4,7,4]);
  assert.deepEqual([longer.strips, longer.stripsPerRoll, longer.rolls, longer.remainingIn], [26,3,9,96]);
  assert.throws(() => wallpaperEstimate({ ...room, trimIn: -1 }), RangeError);
});

test("a 27 ft roll still takes only two 9 ft strips with trim and no pattern", () => {
  for (const repeatIn of [0, 24]) {
    const r = wallpaperEstimate({ wallWidthFt: 10, heightFt: 9, rollWidthIn: 27, rollLengthFt: 27, repeatIn, trimIn: 6 });
    assert.deepEqual([r.strips, r.stripsPerRoll, r.rolls], [5,2,3]);
  }
});

test("half-drop reserves alignment space after the last strip", () => {
  const r = wallpaperEstimate({ wallWidthFt: 12, heightFt: 8, rollWidthIn: 20.5, rollLengthFt: 33, trimIn: 6, repeatIn: 21, match: "half" });
  assert.deepEqual([r.dropIn, r.stripsPerRoll, r.remainingIn, r.rolls], [115.5,3,49.5,3]);
});

test("drywall room and screw guides agree with separately rounded sheet orders", () => {
  for (const [lengthFt, windows, sheet, expected] of [
    [12,1,"4x8",[12,5,511,4.9,201]],
    [14,2,"4x8",[13,6,574,5.5,225]],
    [14,2,"4x12",[9,4,560,5.6,231]],
  ]) {
    const a = drywallArea({ lengthFt, widthFt: 12, heightFt: 8, doors: 1, windows });
    const r = drywallEstimate({ wallSqFt: a.walls, ceilingSqFt: a.ceiling, sheet });
    assert.deepEqual([r.wallSheets,r.ceilingSheets,r.screws,r.mudGal,r.tapeFt], expected);
  }
});

test("drywall study covers 325 distinct rooms and both cutting assumptions", () => {
  const csv = readFileSync(new URL("../public/studies/drywall.csv", import.meta.url), "utf8");
  const rows = csv.trim().split(/\r?\n/).slice(1).map(row => row.split(",").map(Number));
  assert.equal(rows.length, 325);
  assert.equal(new Set(rows.map(row => row.slice(0,2).join(","))).size, 325);
  assert.deepEqual(rows.find(([l,w]) => l === 144 && w === 144), [144,144,22,11,44,0,-176,17,11]);
  for (const [l,w,a,b,,,extra] of rows) {
    assert.ok(l >= w && w >= 96 && l <= 240 && !(l % 6) && !(w % 6));
    assert.equal(extra, 48*b - 32*a);
  }
  for (const [i,expected] of [[2,[76,35,214]], [7,[69,39,217]]]) {
    const counts = [-1,0,1].map(k => rows.filter(r => Math.sign(48*r[i+1] - 32*r[i]) === k).length);
    assert.deepEqual(counts, expected);
  }
});
