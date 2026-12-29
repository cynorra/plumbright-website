---
title: "Retaining Wall Block Calculator: Trench, Capstone & Geogrid Math"
description: "How many retaining wall blocks you need: wall face area, the buried starter course, capstones, the gravel base, geogrid and a 10% waste allowance."
published: 2026-11-04
updated: 2026-12-29
tool: brick
---

**Blocks = (courses including one buried) × (blocks per course), plus about 10% for cuts and breakage. Capstones = wall length ÷ cap length.** A 20 ft wall with 3 ft exposed, in 16 × 6 in blocks, takes 7 courses of 15 blocks: 105, or **116 with 10% extra**, and 22 caps.

## Block and cap sizes

<div class="table-wrap"><table>
<thead>
<tr>
<th>Material Type</th>
<th>Nominal Dimensions (L x D x H)</th>
<th>Actual Face Area (sq ft)</th>
<th>Blocks/Capstones per sq ft / linear ft</th>
<th>Gravel Volume per Linear Foot (cu ft)</th>
</tr>
</thead>
<tbody>
<tr>
<td>Standard Retaining Wall Block</td>
<td>16" x 8" x 6"</td>
<td>0.6665 (16" L x 6" H)</td>
<td>1.5 blocks/sq ft</td>
<td>-</td>
</tr>
<tr>
<td>Standard Retaining Wall Block</td>
<td>12" x 8" x 4"</td>
<td>0.333 (12" L x 4" H)</td>
<td>3.0 blocks/sq ft</td>
<td>-</td>
</tr>
<tr>
<td>Capstone (Standard)</td>
<td>12" x 8" x 3"</td>
<td>-</td>
<td>1.0 capstone/linear ft</td>
<td>-</td>
</tr>
<tr>
<td>Capstone (Large)</td>
<td>16" x 10" x 4"</td>
<td>-</td>
<td>0.75 capstone/linear ft</td>
<td>-</td>
</tr>
<tr>
<td>Gravel Base (for 18" W x 6" D trench)</td>
<td>-</td>
<td>-</td>
<td>-</td>
<td>0.75 cu ft/linear ft</td>
</tr>
<tr>
<td>Geogrid (per layer, for 4 ft embedment)</td>
<td>-</td>
<td>-</td>
<td>4 linear ft per linear ft of wall</td>
<td>-</td>
</tr>
</tbody>
</table></div>

Use the face size of the block you are actually buying; nominal sizes differ between systems.

## Worked example: 20 ft long, 3 ft exposed

1. **Per course:** 20 ft × 12 ÷ 16 in = 15 blocks.
2. **Courses:** 36 in ÷ 6 in = 6, plus 1 buried = 7.
3. **Blocks:** 105, plus 10% = **116**.
4. **Caps:** 20 caps of 12 in, plus 10% = **22**.
5. **Base gravel:** 18 in wide × 6 in deep × 20 ft = 15 cu ft; with 10%, 0.61 cu yd.

## Lengths that avoid cut blocks

<figure class="my-6">
<svg viewBox="0 0 300 208" role="img" aria-labelledby="wall-t" class="w-full max-w-lg">
  <title id="wall-t">Cross-section of a block wall with cap, buried first course, drainage stone and pipe</title>
  <rect x="60" y="30" width="70" height="22" fill="none" stroke="var(--foreground)" />
  <rect x="60" y="52" width="70" height="22" fill="none" stroke="var(--foreground)" />
  <rect x="60" y="74" width="70" height="22" fill="none" stroke="var(--foreground)" />
  <rect x="60" y="96" width="70" height="22" fill="none" stroke="var(--foreground)" />
  <rect x="60" y="118" width="70" height="22" fill="none" stroke="var(--foreground)" />
  <rect x="60" y="140" width="70" height="22" fill="none" stroke="var(--foreground)" />
  <rect x="56" y="162" width="78" height="22" fill="var(--muted)" stroke="var(--foreground)" />
  <rect x="60" y="22" width="76" height="8" fill="var(--muted)" stroke="var(--foreground)" />
  <rect x="130" y="30" width="40" height="154" fill="none" stroke="var(--foreground)" />
  <circle cx="150" cy="172" r="9" fill="none" stroke="var(--foreground)" />
  <line x1="10" y1="162" x2="60" y2="162" stroke="var(--foreground)" />
  <text x="30" y="156" font-size="12" text-anchor="middle" fill="var(--foreground)">grade</text>
  <text x="150" y="95" font-size="12" text-anchor="middle" fill="var(--foreground)">stone</text>
  <text x="210" y="176" font-size="12" text-anchor="start" fill="var(--foreground)">drain pipe</text>
  <line x1="160" y1="172" x2="205" y2="172" stroke="var(--foreground)" />
  <text x="210" y="30" font-size="12" text-anchor="start" fill="var(--foreground)">cap</text>
  <line x1="136" y1="26" x2="205" y2="26" stroke="var(--foreground)" />
  <text x="210" y="162" font-size="12" text-anchor="start" fill="var(--foreground)"></text>
  <text x="95" y="200" font-size="12" text-anchor="middle" fill="var(--foreground)">shaded bottom course is buried</text>
</svg>
<figcaption class="text-sm text-muted-foreground mt-2">Section through the wall. Widths are not to scale.</figcaption>
</figure>

A 16 in block fits a whole number of times only when the wall length is a multiple of 4 ft:

<div class="table-wrap">
<table>
<thead><tr><th>Wall length</th><th>16 in blocks per course</th><th>Cut blocks in a 7-course wall</th></tr></thead>
<tbody>
<tr><td>16 ft</td><td>12</td><td>none</td></tr>
<tr><td>18 ft</td><td>13.5</td><td>at least one half per course</td></tr>
<tr><td>20 ft</td><td>15</td><td>none</td></tr>
<tr><td>22 ft</td><td>16.5</td><td>at least one half per course</td></tr>
<tr><td>24 ft</td><td>18</td><td>none</td></tr>
</tbody>
<caption>Straight wall, before half blocks used for running bond.</caption>
</table>
</div>

If the wall's end is flexible, stretching 18 ft to 20 ft adds 1.5 blocks per course and removes that cut.

## When the cap stays level but the base steps

A wall schedule shows 12 columns of units along a level top. The first eight columns have three courses and the last four have five. Multiplying all 12 by the tallest count produces 60 blocks. Counting the steps gives 24 + 20 = 44. The cap still crosses 12 positions if its module matches the block. Use the total courses on the drawing, including any buried rows, and keep corners and special ends on their own lines.

## Drainage stone behind the wall

This is often the largest stone order and the easiest to forget. Many block systems call for a column of clean drainage stone at least 12 in wide behind the blocks (some makers say 14 in), with a drain pipe at the bottom. For this wall, 1 ft × 3 ft × 20 ft = 60 cu ft, or about **2.4 cu yd with 10% waste**, roughly four times the base gravel. Check your system's detail for the width and fabric.

## The buried course weighs more on low walls

For a 20 ft wall of 16 × 6 in blocks:

<div class="table-wrap"><table>
<thead><tr><th>Exposed height</th><th>Courses incl. buried</th><th>Blocks</th><th>With 10% extra</th><th>Share that is buried</th></tr></thead>
<tbody>
<tr><td>1 ft</td><td>3</td><td>45</td><td>50</td><td>33%</td></tr>
<tr><td>2 ft</td><td>5</td><td>75</td><td>83</td><td>20%</td></tr>
<tr><td>3 ft</td><td>7</td><td>105</td><td>116</td><td>14%</td></tr>
</tbody>
</table></div>

On a 1 ft garden wall, leaving the buried course out leaves you a third short. Running bond also needs half blocks at the ends of every other course.

## Geogrid and permits

Geogrid is usually required on taller walls (many makers start around 3 to 4 ft, some lower) and where the wall holds a slope or a driveway; short walls often need none. Spacing and length come from the block maker or an engineer. As a counting illustration only: 4 layers on a 20 ft wall, reaching 4 ft back, is 80 linear ft of a 4 ft roll. The International Residential Code exempts walls from a permit only up to 4 ft, measured from the bottom of the footing, and only with no surcharge; many places are stricter.

## Getting the base right

Dig for the gravel plus the buried course, compact the soil, then compact and level the base. Every error in the first course repeats up the wall. Call 811 before you dig. The [brick and block calculator](/brick-calculator/) helps with other block sizes, and the [paver base guide](/guides/paver-base-depth-sand-and-crushed-stone-layers/) covers compacting stone in layers.

## Questions that change the design, not just the count

**What sits above the wall?** A driveway, parked car, shed or a slope rising behind the wall adds load. A wall that is fine beside a flat lawn may need geogrid or an engineer there.

**How tall is it really?** Many codes measure from the bottom of the footing or base, so the buried course counts. A wall that looks 3 1/2 ft tall can be over a 4 ft permit limit.

**Where does the drain pipe go?** It has to come out somewhere lower, at an end or through the face. Without an outlet the stone column fills with water.

**Does the ground slope along the wall?** Then the base is stepped in whole block heights, with each step still buried. Count the courses for each section separately instead of using one height for the whole length, and add a few blocks for the steps.

**Two walls close together?** Terraces can load each other. Do not assume two short walls behave like two separate ones without checking the spacing rule for your block system.

## End blocks on alternating courses

A drawing showing ten full units per course may require a half unit at each end of every other course. Over four courses, two plain rows take twenty full units. Two offset rows take eighteen full units plus four halves. The face area still equals forty full blocks.

If factory halves are sold separately, the order is 38 full units and four halves. If the manufacturer permits cutting and both halves are usable, forty full units may suffice. Check exposed ends and connector positions before relying on that saving.

## Sources

- [City of Walnut Creek: retaining walls](https://www.walnutcreekca.gov/government/community-development-department/permits/building-permits/building-and-land-use-regulations/retaining-walls), an example of the 4 ft and surcharge permit rule.
- [Unilock: how to build a retaining wall](https://contractor.unilock.com/hardscape-education-documents/how-to-build-a-retaining-wall/), drainage gravel behind the wall.
