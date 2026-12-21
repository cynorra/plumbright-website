---
title: "Deck Beam Span Rules and Sizing: How to Find the Right Beam"
description: "How deck beam loads work, how to find tributary width, post load and footing size, and where to read the allowed beam span for your lumber."
published: 2026-11-03
updated: 2026-12-21
tool: deck
---

**Read the allowed beam span from a code table (IRC R507.5, or the American Wood Council's DCA 6) using your lumber species, beam size and joist length.** What you can calculate yourself is how much deck each beam carries, the load on each post and the footing it needs.

We do not copy the beam table here. Spans change with species, grade, plies, joist length, cantilever and local design loads, and a shortened copy is easy to misread.

## Tributary width

A beam carries half the joist span on each side of it. A beam at the outer end of joists hung from a ledger carries half that span plus any overhang beyond it. A middle beam adds half of the span on one side to half of the span on the other.

## Loads

A common residential design figure is 40 psf live plus 10 psf dead, 50 in total; snow country can require more. Load per foot of beam is tributary width × 50. Multiply by the post spacing for the load on an interior post. End posts take about half.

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

## Worked example: 16 × 12 ft deck

Joists run 10 ft from the ledger to the beam and overhang it 2 ft. The tributary width is 5 + 2 = 7 ft, or 350 lb per foot. With posts 8 ft apart, each interior post takes 2,800 lb. On 2,000 psf soil that needs 1.4 sq ft of footing, a square a little over 14 in on a side, so build at least 15 or 16 in. Then check in the table that your beam can span 8 ft while carrying 10 ft joists, and that the overhang is allowed.

## What moving the beam does

On a 12 ft deep deck with posts 8 ft apart:

<div class="table-wrap"><table>
<thead><tr><th>Overhang past the beam</th><th>Joist span</th><th>Tributary width</th><th>Interior post load</th></tr></thead>
<tbody>
<tr><td>none</td><td>12 ft</td><td>6 ft</td><td>2,400 lb</td></tr>
<tr><td>1 ft</td><td>11 ft</td><td>6.5 ft</td><td>2,600 lb</td></tr>
<tr><td>2 ft</td><td>10 ft</td><td>7 ft</td><td>2,800 lb</td></tr>
</tbody>
</table></div>

Pulling the beam toward the house shortens the joists but loads the beam more. Adding a fourth post to a 16 ft beam, giving three spans of 5 ft 4 in, lowers the interior load at 7 ft tributary width to about 1,870 lb, for one more hole.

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
<figcaption class="text-sm text-muted-foreground mt-2">Half the joist span plus the overhang goes to the beam.</figcaption>
</figure>

Side of a square footing for one post load on three soil bearing values:

<div class="table-wrap">
<table>
<thead><tr><th>Post load</th><th>1,500 psf soil</th><th>2,000 psf</th><th>3,000 psf</th></tr></thead>
<tbody>
<tr><td>1,600 lb</td><td>12.4 in</td><td>10.7 in</td><td>8.8 in</td></tr>
<tr><td>2,400 lb</td><td>15.2 in</td><td>13.1 in</td><td>10.7 in</td></tr>
<tr><td>2,800 lb</td><td>16.4 in</td><td>14.2 in</td><td>11.6 in</td></tr>
<tr><td>3,200 lb</td><td>17.5 in</td><td>15.2 in</td><td>12.4 in</td></tr>
<tr><td>4,000 lb</td><td>19.6 in</td><td>17.0 in</td><td>13.9 in</td></tr>
</tbody>
<caption>Square root of load ÷ bearing. Round up; your code's minimum size and depth still apply.</caption>
</table>
</div>

Weak soil at 1,500 psf needs a footing about 15% wider than 2,000 psf does. If you do not know the soil, ask the building department which value they accept.

## Building it

The plies of a built-up beam must be fastened on the schedule in the code or from the screw maker, and splices have to fall where the drawing allows. Use connectors rated for treated lumber. Long cantilevers also feel bouncy, which no span table measures.

Next steps: [footing depth and width](/guides/concrete-footing-depth-and-width/), [joist spacing](/guides/deck-joist-spacing/), [counting deck boards](/guides/how-many-deck-boards-do-i-need/) and the [deck calculator](/deck-calculator/). Have the drawing approved before you dig.

## What to bring to the plan check

A simple drawing saves a second visit: deck length and depth, ledger position, joist size and spacing, beam position and overhang, post spacing, post height and the footing size you worked out. Mark the lumber species and grade, since the allowed span depends on them, and note any hot tub, roof or stair landing that adds load. Those need design beyond the figures here.

## Where loads are not typical

The 50 psf figure assumes an ordinary deck. Heavy planters, an outdoor kitchen or deep drifting snow concentrate weight on part of the frame, and the post nearest that spot carries far more than the table shows.

## Bearing, splices and hardware

Sizing the lumber is only half the check; how the beam sits on its posts matters just as much. Built-up multi-ply beams must bear directly on top of the post—either in a notched 6×6 seat or inside a rated post-to-beam cap—rather than hanging off the side of a post on bolts alone. Every beam splice must land directly over a post, never out in the open span between supports.

Fasten multi-ply beams together according to the prescriptive schedule using corrosion-resistant nails or structural screws rated for ground-contact treated lumber, and match joist hangers and hurricane ties to the same coating class so dissimilar metals do not corrode inside the joints.

## Sources

- [American Wood Council, DCA 6: Prescriptive Residential Wood Deck Construction Guide](https://awc.org/publications/dca/dca6/), American Wood Council. Prescriptive beam, joist and post tables for residential decks.
- [International Code Council, 2021 International Residential Code, section R507 (exterior decks)](https://codes.iccsafe.org/content/IRC2021P1/chapter-5-floors), International Code Council. Table R507.5 gives the maximum deck beam spans; local adoption varies.
