import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scenarios } from "../src/lib/calc/guide-scenarios.js";

// Independently specified reference points from the examples in the guides.
const cases = {
  "carpet-padding-thickness-and-density-rebond-guide": [30, 11, 0],
  "concrete-footing-depth-and-width": [3, 8, 8.5],
  "concrete-for-fence-posts": [12, 24, 19],
  "concrete-sidewalk-thickness-walkway-depth-rules": [10, 6.666666666666667, 13.333333333333334],
  "concrete-stairs-cubic-yards-bags": [10, 6.666666666666667, 0.24691358024691357],
  "deck-beam-span-rules-and-sizing-joists": [4, 152, 2],
  "deck-joist-spacing": [9, 72, 8],
  "deck-mud-calculator-coverage-chart-shower-pan": [2, 2.0833333333333335, 0.20833333333333334],
  "drywall-joint-compound-calculator-weight-per-sheet": [20, 1.5, 1.7307692307692308],
  "drywall-screws-mud-and-tape": [6, 5, 6],
  "exterior-paint-gallons-per-1000-sq-ft-siding-stucco": [300, 3.25, 7],
  "fence-post-depth-frost-line-rules-how-deep-to-dig": [6, 30, 102],
  "french-drain-gravel-depth-and-trench-volume": [100, 3, 2],
  "gravel-driveway-depth-and-layers": [10, 2, 3],
  "how-many-boxes-of-vinyl-plank-flooring": [14, 15, 15],
  "how-many-bricks-per-square-foot": [28, 28, 112],
  "how-many-bundles-of-shingles-in-a-square": [21, 31, 31],
  "how-many-deck-blocks-do-i-need-floating-deck": [4, 16, 4],
  "how-many-deck-boards-do-i-need": [30, 780, 832],
  "how-many-fence-pickets-do-i-need": [10, 166, 170],
  "how-many-retaining-wall-blocks-formula": [4, 44, 16],
  "how-many-sheets-of-drywall-for-a-12x12-room": [2, 1, 13],
  "how-many-tiles-in-a-box": [8, 72, 1],
  "how-much-does-a-cubic-yard-of-gravel-weigh": [42, 457.22110896, 456],
  "how-much-grout-do-i-need": [1, 34, 4],
  "how-much-paint-for-kitchen-cabinets": [12, 120, 4],
  "how-much-paint-to-paint-a-door-quart-vs-gallon": [2, 87.890625, 0.109375],
  "how-to-calculate-stair-stringer-length": [72, 144.125, 0.125],
  "how-to-measure-an-l-shaped-room": [5, 138, 10],
  "mortar-mix-ratio-brick-laying-type-n-vs-s": [5, 30, 3.6],
  "mulch-vs-wood-chips-cubic-yard-weight-and-coverage": [800, 30, 12],
  "primer-and-second-coats": [24, 356.25, 3.75],
  "rebar-spacing-and-size-for-concrete-slabs": [8, 12, 8],
  "roof-pitch-multiplier-chart": [12, 1344, 4.47213595499958],
  "roofing-underlayment-rolls-per-square-synthetic-vs-felt": [40, 2, 3],
  "square-feet-vs-linear-feet-vs-board-feet": [96, 240, 224],
  "stair-baluster-spacing-how-many-balusters": [15, 3.328125, 3.703125],
  "stair-rise-and-run": [14, 105.5, 105],
  "thinset-mortar-coverage-per-bag-trowel-notch-guide": [42, 3, 3],
};

test("every scenario has a reference calculation",()=>{
  assert.deepEqual(Object.keys(scenarios).sort(),Object.keys(cases).sort());
});
for(const [slug,[x,a,b]] of Object.entries(cases)){
  test(slug+" example",()=>{
    const s=scenarios[slug];
    const text=readFileSync("src/content/guides/"+slug+".md","utf8");
    assert.equal(text.split("## "+s.heading+"\n").length,2);
    assert.equal(s.initial,x);
    assert.ok(s.values.includes(x));
    assert.ok(Math.abs(s.calculate(x)[0]-a)<1e-8);
    assert.ok(Math.abs(s.calculate(x)[1]-b)<1e-8);
    for(const v of s.values)assert.ok(s.calculate(v).every(Number.isFinite));
  });
}
test("pooling a hall order depends on the last fraction of a carton",()=>{
  const calc=scenarios["how-many-boxes-of-vinyl-plank-flooring"].calculate;
  assert.deepEqual(calc(13.25),[15,14]);
  assert.deepEqual(calc(13.5),[15,15]);
});
test("thinset crosses the fourth bag at 43 square feet of accent",()=>{
  assert.equal(scenarios["thinset-mortar-coverage-per-bag-trowel-notch-guide"].calculate(43)[1],4);
});
