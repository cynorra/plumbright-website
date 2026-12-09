// Extra checks used by scripts/audit-guides.mjs only (the generator's own validator, guide-quality.mjs, is untouched).
// They look for the problems found in the AdSense-readiness review of Nov 2026: leftover drafting notes, half
// sentences, meta descriptions of the wrong length, guides without a source or calculator link, and simple
// arithmetic statements ("72 / 5 = 14.4") that do not add up.
// Pure functions, no I/O.

const DRAFT_NOTES = [
  [/self-correction/i, "drafting note (\"Self-correction\")"],
  [/\blet['’]s (?!encourage)/i, "drafting voice (\"Let's ...\")"],
  [/\blet us (?:re|try|simplify|assume|calculate)/i, "drafting voice (\"Let us ...\")"],
  [/to be safe/i, "hedging filler (\"to be safe\")"],
  [/\bTODO\b|\bTBD\b|\bFIXME\b/, "TODO / TBD marker"],
  [/\bwait,|\bhmm\b|\bactually, (?:let|that)/i, "thinking-aloud text"],
  [/\bas an ai\b|\blanguage model\b/i, "AI boilerplate"],
  [/\*\*[^*\n]*(?:revised|re-evaluate)[^*\n]*\*\*/i, "revision heading left in the text"],
];

/** @returns {string[]} problems */
export function draftingProblems(body) {
  const out = [];
  for (const [re, label] of DRAFT_NOTES) {
    const m = re.exec(body);
    if (m) out.push(`${label}: "${body.slice(Math.max(0, m.index - 20), m.index + 50).replace(/\s+/g, " ").trim()}"`);
  }
  return out;
}

/** Half sentences: ",." / "and." endings, a last line that stops mid-sentence, a description that is cut off. */
export function truncationProblems(fm, body) {
  const out = [];
  const bad = /(?:\band|\bor|\bincluding|,)\s*\.(?=\s|$)/g;
  for (const line of body.split("\n")) {
    const m = bad.exec(line);
    if (m) out.push(`half sentence: "...${line.slice(Math.max(0, m.index - 25), m.index + m[0].length).trim()}"`);
    bad.lastIndex = 0;
  }
  const last = body.trim().split("\n").filter((l) => l.trim()).pop() || "";
  if (!/[.!?:)>|*`]$/.test(last.trim()) && !/^\s*[-*]\s*\[/.test(last)) out.push(`the guide ends mid-sentence: "...${last.slice(-40)}"`);
  const d = String(fm.description || "").trim();
  if (!/[.!?)]$/.test(d) || /,\.$/.test(d)) out.push(`meta description is cut off: "...${d.slice(-30)}"`);
  if (/\\+"/.test(d) || /\\\\/.test(d)) out.push("meta description has escaped quotes");
  return out;
}

export function descriptionLength(fm) {
  const n = String(fm.description || "").length;
  return n < 120 || n > 155 ? [`meta description is ${n} characters (want 120 to 155)`] : [];
}

/** Needs a calculator link and at least one source (an external link or the methodology page). */
export function linkProblems(body) {
  const out = [];
  if (!/\]\(\/[a-z-]+-calculator\/\)/.test(body)) out.push("no link to a calculator page");
  const src = /^## Sources\s*\n([\s\S]*)$/m.exec(body);
  if (!src) out.push('no "## Sources" section');
  else if (!/\]\(https?:\/\//.test(src[1]) && !/\]\(\/methodology\/\)/.test(src[1])) out.push("the Sources section has no external or methodology link");
  return out;
}

const NUM = String.raw`(\d[\d,]*(?:\.\d+)?)`;
const UNIT = String.raw`(?:\s?(?:ft|in|inches|feet|sq ft|cu ft|cubic feet|cu yd|lb|lbs|gal|gallons|%|sq yd|yards?))?`;
// A "/" counts as division only when it has spaces around it ("7/12" is a pitch, not a quotient). A result in sq yd is a
// converted figure (sq ft ÷ 9), so it is skipped.
const ARITH = new RegExp(String.raw`(?<![\d.,×x*/÷+\-−]\s?)${NUM}${UNIT}(\s[/÷]\s|\s?[×x*]\s?)${NUM}${UNIT}\s?=\s?~?${NUM}(?![\d.])(?!\s?\d+/\d+)(?!\s?(?:sq yd|yd))(?!\s?[×x*/÷+\-−]\s?\d)`, "g");

/** Statements "a op b = c" that are wrong by more than rounding. Chained expressions are skipped. */
export function arithmeticProblems(body) {
  const out = [];
  const text = body.replace(/`/g, "").replace(/\*\*/g, "");
  for (const m of text.matchAll(ARITH)) {
    const a = parseFloat(m[1].replace(/,/g, ""));
    const op = m[2].trim();
    const b = parseFloat(m[3].replace(/,/g, ""));
    const c = parseFloat(m[4].replace(/,/g, ""));
    const want = op === "/" || op === "÷" ? a / b : a * b;
    if (!Number.isFinite(want) || want === 0) continue;
    const tol = Math.max(0.011, Math.abs(want) * 0.015); // two-decimal rounding in the text
    if (Math.abs(want - c) > tol) out.push(`arithmetic: "${m[0].trim()}" but ${a} ${op} ${b} = ${Math.round(want * 1000) / 1000}`);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Evidence checks, added Dec 2026 after a review found guides with invented tables, wrong arithmetic and confident
// claims without a source (a brick-tie count off by 7x, an "IRC table" that does not exist, raw LaTeX on the page).
// Rules: no raw LaTeX, no "mandate/never/always" voice, no unsourced durability or percentage claims, no product
// names in advice, a cited code or standard needs a source link, and the slug has to match the title.
// ---------------------------------------------------------------------------------------------------------------

const BRANDS = /\b(Simpson|Strong-Tie|TRUEGRID|Roman PRO|Zinsser|CORE Gravel|Rust-Oleum|Behr|Sherwin|Benjamin Moore|Home Depot|Lowe['’]s|Menards)\b/;
const UNSOURCED = [
  [/\bwithin \d+(?:\s?(?:to|-)\s?\d+)? (?:months?|years?)\b/i, 'durability timeline ("within N years")'],
  [/\b(?:last|lasts|lasting) (?:\d+ or \d+|\d+(?:\s?(?:to|-)\s?\d+)?) years\b/i, "lifespan claim"],
  [/\bup to \d{2,3}%/i, '"up to N%" claim'],
  [/\b\d,?\d{3} ?PSI\b[^.]{0,60}\b(?:down|drops?|reduc\w+|falls?)\b/i, "strength-loss figure"],
];
const CODE_CITE = /\b(?:IRC|IBC|ASTM|ACI|AWPA|AWC|TMS|ANSI)\b[ -]?(?:Section |Table |No\. )?[A-Z]{0,2}\d/;
const SLUG_STOP = new Set(["vs", "and", "the", "for", "do", "i", "need", "how", "much", "many", "to", "of", "in", "a", "per", "or", "with", "what", "is", "guide", "calculator"]);
// "## Sources", "## Official Sources and Verification", "## Sources and Further Reading"
const SOURCES_HEAD = /^##\s+(?:Official\s+)?Sources\b.*$/m;
const stem = (w) => w.replace(/(ing|es|s)$/i, "");

/** Tokens of a slug or title without stop words and numbers, lower-cased and stemmed. */
const stems = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !SLUG_STOP.has(w) && !/^\d+x?\d*$/.test(w)).map(stem);

/**
 * @param {object} fm frontmatter (title, description)
 * @param {string} body markdown body
 * @param {string} [slug] file name without .md; enables the slug/title check
 * @param {{latex?: "forbid"|"allow", brands?: boolean}} [opts] per-site switches: a site that renders KaTeX sets latex "allow";
 *   a site whose subject is products or legal cases sets brands false
 * @returns {string[]} problems
 */
export function evidenceProblems(fm, body, slug = "", opts = {}) {
  const { latex = "forbid", brands = true } = opts;
  const out = [];
  const parts = body.split(SOURCES_HEAD);
  const main = parts[0];
  const sources = parts.slice(1).join("\n");

  if (latex === "forbid" && /\$\$|\\(?:text|frac|times|approx)\b/.test(body)) out.push("raw LaTeX in the page (it does not render); write formulas in plain text");

  for (const h of body.match(/^##+\s.+$/gm) || []) {
    if (/\b(mandates?|mandatory|strict(?:ly)?)\b/i.test(h)) out.push(`absolute heading: "${h.replace(/^#+\s*/, "")}"`);
  }
  // "always round up" is a plain arithmetic rule, so "always" is not counted.
  const absolute = (main.match(/\b(never|must|mandate[sd]?|strictly)\b/gi) || []).length;
  if (absolute >= 6) out.push(`commanding voice: ${absolute} uses of never/must/mandate (use "usually", "commonly", "check the maker")`);

  for (const [re, label] of UNSOURCED) {
    const m = re.exec(main);
    if (m) out.push(`${label} without a source: "${main.slice(Math.max(0, m.index - 25), m.index + m[0].length + 20).replace(/\s+/g, " ").trim()}"`);
  }
  const brand = brands ? BRANDS.exec(main) : null;
  if (brand) out.push(`product or store name in the advice: "${brand[0]}" (name a product only in Sources)`);

  if (CODE_CITE.test(main) && !/https?:\/\//.test(sources)) out.push("cites a code or standard but the Sources section has no external link");

  if (slug) {
    const s = stems(slug);
    const t = new Set(stems(`${fm.title || ""} ${fm.description || ""}`));
    if (s.length >= 3) {
      const hit = s.filter((w) => t.has(w)).length;
      if (hit / s.length < 0.4) out.push(`slug does not match the title: "${slug}" vs "${fm.title}"`);
    }
  }
  return out;
}

/**
 * External links in the Sources section that no longer exist (404 or 410). Network failures, 403 and timeouts are
 * ignored on purpose: many sites block scripts, and a flaky network must not stop the daily run.
 * @returns {Promise<string[]>} problems
 */
export async function brokenSources(body, fetchImpl = globalThis.fetch) {
  const sources = body.split(SOURCES_HEAD).slice(1).join("\n");
  const urls = [...new Set([...sources.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]))];
  const out = [];
  for (const u of urls) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 12000);
      const r = await fetchImpl(u, { method: "GET", redirect: "follow", signal: ctl.signal, headers: { "user-agent": "Mozilla/5.0" } });
      clearTimeout(timer);
      if (r.status === 404 || r.status === 410) out.push(`source link is dead (${r.status}): ${u}`);
    } catch { /* offline, blocked or slow: not a verdict */ }
  }
  return out;
}
