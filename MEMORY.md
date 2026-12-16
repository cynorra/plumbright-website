# MaterialGuides (`materialguides.com`) — Project Memory & Change Log

## Editorial & Quality Rules
- **No templated / boilerplate content:** Never stamp repeated self-citation lines (such as `/methodology/` boilerplate) into `## Sources`; `/methodology/` is already linked from `src/components/AuthorBox.astro` (commit `d32a408`).
- **Primary sources required on every guide:** Every published and draft guide in `src/content/guides/` must cite at least one verifiable external primary standard, trade association, university extension, or manufacturer technical data sheet (AWC, ICC/IRC, TCNA, CRI, NRCA, NWFA, RFCI, AWPA, ALSC, BIA, USG, Quikrete, PPG, etc.).
- **No AI slop / no quality-gate weakening:** Keep all existing rules in `scripts/audit-guides.mjs` and `scripts/lib/content-quality.mjs` untouched (`MIN_WORDS: 700`). Fix thin content by adding unique, practical, builder-focused field guidance—never by lowering thresholds.

---

## Change Log

### 2026-12-16 — Content Quality Polish, Primary Sources & Boilerplate Removal
1. **Expanded 15 thin guides above the 700-word gate (commit `8704594`):**
   - Added unique, practical installation/field sections to: `concrete-stairs-cubic-yards-bags.md`, `deck-beam-span-rules-and-sizing-joists.md`, `drip-edge-calculator-how-many-pieces-for-roof.md`, `gravel-driveway-depth-and-layers.md`, `how-deep-should-mulch-be.md`, `how-many-bundles-of-shingles-in-a-square.md`, `how-many-rolls-of-wallpaper-do-i-need.md`, `how-many-sheets-of-drywall-for-a-12x12-room.md`, `how-many-tiles-in-a-box.md`, `how-much-carpet-do-i-need.md`, `how-much-does-a-cubic-yard-of-gravel-weigh.md`, `how-much-paint-for-kitchen-cabinets.md`, `how-to-calculate-stair-stringer-length.md`, `roofing-underlayment-rolls-per-square-synthetic-vs-felt.md`, `thinset-mortar-coverage-per-bag-trowel-notch-guide.md`.
   - Unblocked GitHub Actions `Daily Auto-Blog Generator & Publisher` (`audit-guides`: 57/57 passed, 0 failed).
2. **Removed repeated `/methodology/` self-citation boilerplate from 64 guides:**
   - Stripped the repeated `- [Material Guides methodology](/methodology/), Material Guides. Every formula, constant and rounding rule used in the calculators and the worked examples on this page.` line from `## Sources` across 64 guides to eliminate template repetition.
3. **Added verified external primary sources to all 14 guides that lacked them (0 / 68 remaining without external sources):**
   - `fence-post-spacing.md` (AWPA UC4A, Southern Pine Council)
   - `how-many-fence-pickets-do-i-need.md` (American Fence Association)
   - `privacy-fence-materials-list.md` (American Fence Association, AWPA)
   - `flooring-waste-factor.md` (NWFA)
   - `how-many-boxes-of-vinyl-plank-flooring.md` (RFCI)
   - `how-many-tiles-in-a-box.md` (TCNA)
   - `tile-waste-factor-by-layout.md` (TCNA)
   - `how-much-grout-do-i-need.md` (TCNA, Custom Building Products)
   - `how-much-carpet-do-i-need.md` (CRI)
   - `how-to-calculate-square-feet-and-yardage-for-carpet.md` (CRI)
   - `carpet-roll-width-and-seams.md` (CRI)
   - `how-to-measure-an-l-shaped-room.md` (ANSI Z765 / Home Innovation Research Labs)
   - `roof-pitch-multiplier-chart.md` (NRCA)
   - `square-feet-vs-linear-feet-vs-board-feet.md` (ALSC / PS 20)
4. **Deepened 9 borderline guides after boilerplate removal (unique field sections, zero templates):**
   - `concrete-bag-sizes-40-60-80-lb.md`, `concrete-slab-thickness.md`, `drywall-joint-compound-calculator-weight-per-sheet.md`, `drywall-screws-mud-and-tape.md`, `how-many-bricks-per-square-foot.md`, `how-many-gallons-of-paint-for-15x15-room.md`, `how-much-mulch-do-i-need.md`, `primer-and-second-coats.md`, `stair-baluster-spacing-how-many-balusters.md`.
5. **Verification:**
   - `npm run audit-guides`: **57 / 57 passed, 0 failed**, warnings reduced from `101` to `87` (0 missing external source warnings).
   - No scripts, workflows, or quality thresholds were modified.
