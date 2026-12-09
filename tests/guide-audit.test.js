import { test } from "node:test";
import assert from "node:assert/strict";
import { draftingProblems, truncationProblems, descriptionLength, linkProblems, arithmeticProblems } from "../scripts/lib/guide-audit-extra.mjs";

test("drafting notes are caught", () => {
  assert.equal(draftingProblems("The width is 5.\n*Self-correction:* it was wrong.").length, 1);
  assert.equal(draftingProblems("Let's simplify for ordering.").length, 1);
  assert.deepEqual(draftingProblems("A clean sentence about concrete."), []);
});

test("half sentences and cut-off descriptions are caught", () => {
  assert.equal(truncationProblems({ description: "A full sentence." }, "Text and.\n\nEnd.").length, 1);
  assert.equal(truncationProblems({ description: "Cut off and," }, "Done.").length, 1);
  assert.equal(truncationProblems({ description: "Fine." }, "Ends here without a full stop").length, 1);
  assert.deepEqual(truncationProblems({ description: "Fine." }, "A whole paragraph."), []);
});

test("description length 120 to 155", () => {
  assert.equal(descriptionLength({ description: "x".repeat(119) }).length, 1);
  assert.equal(descriptionLength({ description: "x".repeat(156) }).length, 1);
  assert.equal(descriptionLength({ description: "x".repeat(140) }).length, 0);
});

test("a guide needs a calculator link and sources", () => {
  assert.equal(linkProblems("No links.").length, 2);
  assert.equal(linkProblems("[calc](/paint-calculator/)\n\n## Sources\n\n- [m](/methodology/), Material Guides. Formulas.").length, 0);
});

test("arithmetic statements are checked, chains and conversions are not", () => {
  assert.equal(arithmeticProblems("N = 72 / 5 = 14.4").length, 0);
  assert.equal(arithmeticProblems("N = 72 / 5 = 15.4").length, 1);
  assert.equal(arithmeticProblems("12 ft × 15.5 ft = 20.67 sq yd").length, 0);
  assert.equal(arithmeticProblems("7/12 = 1.1577").length, 0);
  assert.equal(arithmeticProblems("40 ÷ 6 = 6 11/16 in").length, 0);
  assert.equal(arithmeticProblems("10 × 10 × 4 = 400").length, 0);
});

import { evidenceProblems, brokenSources } from "../scripts/lib/guide-audit-extra.mjs";

test("evidence: raw LaTeX, absolute headings, unsourced claims and brands are caught", () => {
  const fm = { title: "Fence Post Depth", description: "How deep to dig fence posts." };
  assert.equal(evidenceProblems(fm, "Area is $$\text{A} = 2$$.").length, 1);
  assert.equal(evidenceProblems(fm, "## Pile Direction Mandate\n\nText.").length, 1);
  assert.equal(evidenceProblems(fm, "The post rots within 5 years.").length, 1);
  assert.equal(evidenceProblems(fm, "It loses up to 80% strength.").length, 1);
  assert.equal(evidenceProblems(fm, "Use a Simpson post base.").length, 1);
  assert.deepEqual(evidenceProblems(fm, "Always round up to whole bags.\n\n## Sources\n\n- [m](/methodology/), x."), []);
});

test("evidence: a cited code needs a source link, six commands are too many", () => {
  const fm = { title: "Deck Post Size", description: "Post height limits." };
  assert.equal(evidenceProblems(fm, "IRC R507.4 limits height.\n\n## Sources\n\n- [m](/methodology/), x.").length, 1);
  assert.equal(evidenceProblems(fm, "IRC R507.4 limits height.\n\n## Sources\n\n- [UpCodes](https://up.codes/s/deck-posts), UpCodes.").length, 0);
  const shouty = "You must a. Never b. You must c. Never d. You must e. Never f.";
  assert.equal(evidenceProblems(fm, shouty).length, 1);
});

test("evidence: slug has to match the title", () => {
  const fm = { title: "Deck Post Size: 4x4 vs 6x6 and How Tall a Post Can Be", description: "Deck post height limits." };
  assert.equal(evidenceProblems(fm, "Text.", "deck-joist-spacing-12-vs-16-vs-24-inches").length, 1);
  assert.equal(evidenceProblems(fm, "Text.", "deck-post-size-4x4-vs-6x6").length, 0);
});

test("dead source links (404) are reported, other failures are not", async () => {
  const body = "Text.\n\n## Sources\n\n- [A](https://a.example/gone), A.\n- [B](https://b.example/blocked), B.\n- [C](https://c.example/offline), C.";
  const fake = async (u) => { if (u.includes("c.example")) throw new Error("offline"); return { status: u.includes("a.example") ? 404 : 403 }; };
  const out = await brokenSources(body, fake);
  assert.equal(out.length, 1);
  assert.match(out[0], /a\.example\/gone/);
});

test("evidence options: KaTeX sites allow LaTeX, legal sites allow case names, official-sources headings are understood", () => {
  const fm = { title: "Overtime Pay", description: "Overtime pay rules." };
  assert.equal(evidenceProblems(fm, "Pay = $$\text{rate}$$").length, 1);
  assert.equal(evidenceProblems(fm, "Pay = $$\text{rate}$$", "", { latex: "allow" }).length, 0);
  assert.equal(evidenceProblems(fm, "Camp v. Home Depot held it.", "", { brands: false }).length, 0);
  assert.equal(evidenceProblems(fm, "A path is C:\Program Files\Steam\[id].").length, 0);
  assert.equal(evidenceProblems(fm, "FLSA 29 USC 207 applies.\n\n## Official Sources and Verification\n\n- [DOL](https://www.dol.gov/), DOL.").length, 0);
});
