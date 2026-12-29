---
title: "Deck Beam Span Rules and Sizing: How to Find the Right Beam"
description: "How deck beam loads work, how to find tributary width, post load and footing size, and where to read the allowed beam span for your lumber."
published: 2026-11-03
updated: 2026-12-29
tool: deck
---

**Read the allowed beam span from a code table (IRC R507.5, or the American Wood Council's DCA 6) using your lumber species, beam size and joist length.** The examples below estimate reactions for simple supports under uniform load. Use the approved design for footing dimensions.

We do not copy the beam table here. Spans change with species, grade, plies, joist length, cantilever and local design loads, and a shortened copy is easy to misread.

## Tributary width

Start with a uniformly loaded joist spanning between two supports with no overhang. Each support carries half the load. For a beam between two independent simple spans, add half the span on each side. Continuous joists and overhangs change the reactions.

For the example below a joist runs from the ledger to an outer beam and continues past that beam. The total uniform load acts at the midpoint of the full joist length. Balance moments about the ledger to calculate the outer support reaction. This is an idealized two-support calculation. The adopted span tables have their own loading and cantilever conditions.

## Loads

Assume a uniform 50 psf for comparison. Multiply the effective width carried by the beam by 50 to get pounds per foot. The post columns assume equal, simply supported beam segments, each delivering half its load to each end. An interior post supports two ends. A continuous beam can give a different result.

<div class="table-wrap">
<table>
<thead>
<tr><th>Tributary width</th><th>Line load (lb per ft)</th><th>Post load, posts 6 ft apart (lb)</th><th>Posts 8 ft apart (lb)</th><th>Posts 10 ft apart (lb)</th></tr>
</thead>
<tbody>
<tr><td>4 ft</td><td>200</td><td>1,200</td><td>1,600</td><td>2,000</td></tr>
<tr><td>5 ft</td><td>250</td><td>1,500</td><td>2,000</td><td>2,500</td></tr>
<tr><td>6 ft</td><td>300</td><td>1,800</td><td>2,400</td><td>3,000</td></tr>
<tr><td>7 ft</td><td>350</td><td>2,100</td><td>2,800</td><td>3,500</td></tr>
<tr><td>8 ft</td><td>400</td><td>2,400</td><td>3,200</td><td>4,000</td></tr>
</tbody>
</table>
</div>

## What reaches the beam on a 16 × 12 ft deck?

On the drawing, mark the ledger, the beam line and the outside edge separately. A 12 ft deck depth gives the overall dimension. You still need the beam position to calculate how the load divides.

Take a 1 ft wide strip of deck extending 12 ft out from the ledger. At 50 psf the strip carries 600 lb, acting 6 ft out. The outer beam is 10 ft from the ledger. Balancing moments gives 600 × 6 ÷ 10 = **360 lb** at the beam and the remaining 240 lb at the ledger. The beam therefore sees 360 lb per linear foot, equivalent to a 7.2 ft loaded width.

Two independent 8 ft beam segments meeting at an interior post each contribute 1,440 lb. The post total is **2,880 lb** in this example. Confirm the actual reactions, span limits and connections for the specific framing plan before sizing footings.

## What moving the beam does

On a 12 ft deep deck with posts 8 ft apart:

<div class="table-wrap"><table>
<thead><tr><th>Overhang past the beam</th><th>Joist span</th><th>Effective width</th><th>Interior post load</th></tr></thead>
<tbody>
<tr><td>none</td><td>12 ft</td><td>6 ft</td><td>2,400 lb</td></tr>
<tr><td>1 ft</td><td>11 ft</td><td>6.55 ft</td><td>2,618 lb</td></tr>
<tr><td>2 ft</td><td>10 ft</td><td>7.2 ft</td><td>2,880 lb</td></tr>
</tbody>
</table></div>

Moving the beam inward keeps the same 12 ft of decking and the same 600 lb on each strip. The shorter lever arm raises the beam reaction. The table uses unrounded reactions before rounding post loads to whole pounds.

## Soil changes the footing size

<figure class="my-6">
<svg viewBox="0 0 300 145" role="img" aria-labelledby="trib-t" class="w-full max-w-lg">
  <title id="trib-t">Deck plan showing the strip of deck whose load goes to the beam</title>
  <rect x="20" y="20" width="260" height="100" fill="none" stroke="var(--foreground)" />
  <rect x="20" y="62" width="260" height="58" fill="var(--muted)" stroke="var(--foreground)" />
  <line x1="20" y1="24" x2="280" y2="24" stroke="var(--foreground)" stroke-width="7" />
  <line x1="20" y1="100" x2="280" y2="100" stroke="var(--foreground)" stroke-width="7" />
  <text x="150" y="16" font-size="12" text-anchor="middle" fill="var(--foreground)">ledger</text>
  <text x="150" y="95" font-size="12" text-anchor="middle" fill="var(--foreground)">beam</text>
  <text x="150" y="137" font-size="12" text-anchor="middle" fill="var(--foreground)">shaded: deck carried by the beam</text>
</svg>
<figcaption class="text-sm text-muted-foreground mt-2">The shaded area illustrates a tributary strip. Use the support reactions above when the joists overhang.</figcaption>
</figure>

For comparison, these are bearing-area equivalents for centered loads. Footing thickness, minimum dimensions and soil values must come from the project design.

<div class="table-wrap">
<table>
<thead><tr><th>Post load</th><th>1,500 psf soil</th><th>2,000 psf</th><th>3,000 psf</th></tr></thead>
<tbody>
<tr><td>1,600 lb</td><td>12.4 in</td><td>10.7 in</td><td>8.8 in</td></tr>
<tr><td>2,400 lb</td><td>15.2 in</td><td>13.1 in</td><td>10.7 in</td></tr>
<tr><td>2,880 lb</td><td>16.6 in</td><td>14.4 in</td><td>11.8 in</td></tr>
<tr><td>3,200 lb</td><td>17.5 in</td><td>15.2 in</td><td>12.4 in</td></tr>
<tr><td>4,000 lb</td><td>19.6 in</td><td>17.0 in</td><td>13.9 in</td></tr>
</tbody>
<caption>Side in inches = 12 × √(load in lb ÷ allowable pressure in psf). Values are rounded to the nearest tenth for comparison.</caption>
</table>
</div>

Weak soil at 1,500 psf needs a footing about 15% wider than 2,000 psf does. If you do not know the soil, ask the building department which value they accept.

## Building it

The plies of a built-up beam must be fastened on the schedule in the code or from the screw maker, and splices have to fall where the drawing allows. Use connectors rated for treated lumber. Long cantilevers also feel bouncy, which no span table measures.

Next steps: [footing depth and width](/guides/concrete-footing-depth-and-width/), [joist spacing](/guides/deck-joist-spacing/), [counting deck boards](/guides/how-many-deck-boards-do-i-need/) and the [deck calculator](/deck-calculator/). Have the drawing approved before you dig.

## A post center is not a board end

A beam order based on three post centers at 0, 6 and 12 ft totals 144 inches between the outside marks. If the approved detail shows a projection at both ends, a 12 ft member has already run out of length. At 4 inches per end the cut list reads 152 inches per ply. Across three plies the omitted length adds up to 2 ft, but a loose 2 ft scrap cannot extend the specified continuous pieces. Read the end dimensions and splice locations from the plan.

## What to bring to the plan check

A simple drawing saves a second visit: deck length and depth, ledger position, joist size and spacing, beam position and overhang, post spacing, post height and the footing size you worked out. Mark the lumber species and grade, since the allowed span depends on them, and note any hot tub, roof or stair landing that adds load. Those need design beyond the figures here.

## Where loads are not typical

The 50 psf figure assumes an ordinary deck. Heavy planters, an outdoor kitchen or deep drifting snow concentrate weight on part of the frame, and the post nearest that spot carries far more than the table shows.

## Bearing, splices and hardware

Sizing the lumber is only half the check; how the beam sits on its posts matters just as much. Built-up multi-ply beams must bear directly on top of the post—either in a notched 6×6 seat or inside a rated post-to-beam cap—rather than hanging off the side of a post on bolts alone. Every beam splice must land directly over a post, never out in the open span between supports.

Fasten multi-ply beams together according to the prescriptive schedule using corrosion-resistant nails or structural screws rated for ground-contact treated lumber, and match joist hangers and hurricane ties to the same coating class so dissimilar metals do not corrode inside the joints.

## Sources

- [American Wood Council, DCA 6: Prescriptive Residential Wood Deck Construction Guide](https://awc.org/publications/dca/dca6/), American Wood Council. Prescriptive beam, joist and post tables for residential decks.
- [2021 IRC §R507.5](https://codes-conv.iccsafe.org/content/IRC2021V3.0/chapter-5-floors). Beam span tables for residential decks. Check the locally adopted edition.
