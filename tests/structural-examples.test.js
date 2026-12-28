import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stairLayout } from "../src/lib/calc/stairs.js";

const guide = slug => readFileSync(new URL("../src/content/guides/" + slug + ".md", import.meta.url), "utf8");
const rows = slug => [...guide(slug).matchAll(/<tr>(<td>.*?)<\/tr>/g)].map(row =>
  [...row[1].matchAll(/<td>(.*?)<\/td>/g)].map(cell => parseFloat(cell[1].replaceAll(",", "")))
);

test("stair drift uses the full rise and the displayed sixteenth", () => {
  const example = stairLayout({ totalRiseIn: 105.5 });
  assert.equal(example.riserFraction, "7 1/16");
  assert.equal(example.riseDriftIn, 7/16);
  assert.equal(stairLayout({ totalRiseIn: 108 }).riseDriftIn, -3/16);
  assert.equal(stairLayout({ totalRiseIn: 105 }).riseDriftIn, 0);
  const deck = stairLayout({ totalRiseIn: 40, treadIn: 11, widthIn: 48 });
  assert.equal(deck.riseDriftIn, 1/8);
  assert.equal(deck.stringerIn, 77.18);
  assert.equal(deck.stringers, 4);
});

test("rebar cut list deducts cover at both ends", () => {
  const article = guide("rebar-spacing-and-size-for-concrete-slabs");
  let total = 0;
  for (const [feet, count] of [[18, 10], [12, 15]]) {
    const inches = 12 * feet - 2 * 3;
    assert.ok(article.includes("<td>" + count + "</td><td>" + Math.floor(inches/12) + " ft " + inches%12 + " in</td>"));
    assert.ok(inches*2 > 20*12);
    total += inches*count/12;
  }
  assert.ok(article.includes(total + " ft"));
  assert.ok(article.includes((25*20-total) + " ft"));
});

test("footing table uses even-inch sides and whole bags without waste", () => {
  const cases = rows("concrete-footing-depth-and-width").filter(row => row.length === 6);
  assert.equal(cases.length, 4);
  for (const [load, a, b, c, depth, bags] of cases) {
    assert.deepEqual([a,b,c], [1500,2000,3000].map(psf => 2*Math.ceil(6*Math.sqrt(load/psf))));
    assert.equal(bags, Math.ceil(a*a*depth/1728/0.6));
  }
});

test("deck overhang table balances moments for a 12 ft strip", () => {
  const cases = rows("deck-beam-span-rules-and-sizing-joists").filter(row => row.length === 4 && row[1] <= 12);
  assert.equal(cases.length, 3);
  for (const [,span,width,load] of cases) {
    const reaction = 50*12*6/span;
    assert.equal(width, Number((reaction/50).toFixed(2)));
    assert.equal(load, Math.round(reaction*8));
  }
});
