/**
 * Content-quality core shared by tools/content-audit.mjs (audit of every site) and by each site's own generator
 * (scripts/lib/content-quality.mjs is a verbatim copy of this file: keep them identical, `node tools/sync-gate.mjs` copies it).
 * Pure functions, no dependencies. Measures length, keyword density, repetition and duplication from the BODY text only
 * (code blocks, HTML tags and URLs removed).
 */
import fs from 'node:fs';
import path from 'node:path';

export const T = {
  MIN_WORDS: 700, WARN_WORDS: 1000,                                    // below MIN = thin content (FAIL)
  WARN_WORD_DENSITY_PCT: 3.0, FAIL_WORD_DENSITY_PCT: 4.5,              // a single non-stop word that is NOT part of the page topic
  WARN_TOPIC_WORD_DENSITY_PCT: 4.5, FAIL_TOPIC_WORD_DENSITY_PCT: 6.5,  // a word from the title/description (a domain term has to repeat)
  WARN_PHRASE_DENSITY_PCT: 2.0, FAIL_PHRASE_DENSITY_PCT: 3.0,          // two-word phrase, non-topic
  WARN_TOPIC_PHRASE_DENSITY_PCT: 3.0, FAIL_TOPIC_PHRASE_DENSITY_PCT: 4.5,
  MIN_UNIQUE_WORD_RATIO: 0.30, MAX_AVG_SENTENCE_WORDS: 28, MIN_HEADINGS_PER_1000: 2,
  WARN_SHARED_PCT: 25, FAIL_SHARED_PCT: 40,                            // share of 6-word shingles that also occur in another guide
};

const STOP = new Set(`a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself s t don re ve ll d m o y isn aren wasn weren doesn didn won wouldn couldn shouldn hasn haven hadn one two three four five six seven eight nine ten use used using may might must shall get got make made like see per via vs e g eg ie etc yes now new way ways thus however therefore many much every another within without across around whether still even ever never always often jan feb mar apr jun jul aug sep sept oct nov dec january february march april june july august september october november december mon tue tues wed thu thur thurs fri sat sun monday tuesday wednesday thursday friday saturday sunday utc gmt pst est pdt edt`.split(/\s+/));

export function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (k) fm[k[1]] = k[2].replace(/^["']|["']$/g, '').trim();
  }
  return { fm, body: m[2] };
}

export function plainText(body) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(p|div|li|tr|h[1-6]|br|ul|ol|table|figure|figcaption|blockquote)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#>*_|~]+/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/[ \t]+/g, ' ');
}

export const tokens = (text) => (text.toLowerCase().match(/[a-z0-9À-ɏ]+(?:['’][a-z]+)?/g) ?? []);

/** Measures one guide. `input` = { slug, title, description, body } (markdown or HTML body, frontmatter already removed). */
export function analyseText({ slug = '', title = '', description = '', body = '' }) {
  const text = plainText(body);
  const words = tokens(text);
  const n = words.length;
  const content = words.filter((w) => !STOP.has(w) && w.length > 2 && !/^\d+$/.test(w));
  const uni = new Map(); const bi = new Map();
  for (const w of content) uni.set(w, (uni.get(w) ?? 0) + 1);
  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i], b = words[i + 1];
    if (STOP.has(a) || STOP.has(b) || a.length < 3 || b.length < 3) continue;
    const k = `${a} ${b}`; bi.set(k, (bi.get(k) ?? 0) + 1);
  }
  const topicWords = new Set(tokens(`${title} ${description}`).filter((w) => !STOP.has(w) && w.length > 2));
  const pct = (c) => (n ? (100 * c) / n : 0);
  const topWords = [...uni.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([term, count]) => ({ term, count, pct: +pct(count).toFixed(2), topic: topicWords.has(term) }));
  const topPhrases = [...bi.entries()].filter(([, c]) => c >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([term, count]) => ({ term, count, pct: +pct(count * 2).toFixed(2), topic: term.split(' ').some((x) => topicWords.has(x)) }));

  const problems = [];
  const warn = (m) => problems.push({ level: 'WARN', msg: m });
  const fail = (m) => problems.push({ level: 'FAIL', msg: m });
  if (n < T.MIN_WORDS) fail(`thin content: ${n} words (minimum ${T.MIN_WORDS})`);
  else if (n < T.WARN_WORDS) warn(`short: ${n} words (aim for ${T.WARN_WORDS}+)`);
  const dens = (t, kind, wl, fl, wlT, flT) => {
    const w = t.topic ? wlT : wl, f = t.topic ? flT : fl;
    if (n < 300) return;
    if (t.pct > f) fail(`keyword stuffing: "${t.term}" (${kind}) is ${t.pct}% of the text (hard limit ${f}%)`);
    else if (t.pct > w) warn(`heavy repetition: "${t.term}" (${kind}) is ${t.pct}% (watch above ${w}%)`);
  };
  for (const t of topWords) dens(t, 'word', T.WARN_WORD_DENSITY_PCT, T.FAIL_WORD_DENSITY_PCT, T.WARN_TOPIC_WORD_DENSITY_PCT, T.FAIL_TOPIC_WORD_DENSITY_PCT);
  for (const t of topPhrases) dens(t, 'phrase', T.WARN_PHRASE_DENSITY_PCT, T.FAIL_PHRASE_DENSITY_PCT, T.WARN_TOPIC_PHRASE_DENSITY_PCT, T.FAIL_TOPIC_PHRASE_DENSITY_PCT);

  const first = words.slice(0, 1500);
  const uniq = first.length ? new Set(first).size / first.length : 1;
  if (n >= 300 && uniq < T.MIN_UNIQUE_WORD_RATIO) warn(`low vocabulary variety (${(uniq * 100).toFixed(0)}% distinct words): repetitive writing`);
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => tokens(s).length >= 3);
  const avgSent = sentences.length ? n / sentences.length : 0;
  if (avgSent > T.MAX_AVG_SENTENCE_WORDS) warn(`very long sentences (avg ${avgSent.toFixed(0)} words)`);
  const headings = (body.match(/^#{2,3}\s+\S/gm) ?? []).length + (body.match(/<h[23][ >]/gi) ?? []).length;
  if (n >= 600 && headings / (n / 1000) < T.MIN_HEADINGS_PER_1000) warn(`few headings (${headings} for ${n} words)`);

  const tw = tokens(title).filter((w) => !STOP.has(w) && w.length > 2);
  const pairs = tw.slice(0, -1).map((w, i) => `${w} ${tw[i + 1]}`);
  if (pairs.length && !pairs.some((p) => text.toLowerCase().includes(p))) warn("none of the title's key phrases appears in the body");

  const ext = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)|href="(https?:\/\/[^"]+)"/g)].map((m) => m[1] ?? m[2]);
  const extHosts = new Set(ext.map((u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } }).filter(Boolean));
  if (n >= T.MIN_WORDS && extHosts.size < 1) warn('no external source link: nothing shows where the facts come from');

  const sh = new Set();
  for (let i = 0; i + 6 <= words.length; i++) sh.add(words.slice(i, i + 6).join(' '));
  const sent = new Set(sentences.filter((s) => tokens(s).length >= 8).map((s) => s.toLowerCase().replace(/\s+/g, ' ')));
  return { slug, title, words: n, uniq: +uniq.toFixed(2), avgSent: +avgSent.toFixed(1), headings, extLinks: ext.length, extHosts: extHosts.size,
    topWords, topPhrases, problems, _sh: sh, _sent: sent };
}

/** Adds the duplication findings of `p` against `others` (objects returned by analyseText). */
export function compareWith(p, others) {
  const hits = new Map(); let shared = 0;
  for (const s of p._sh) {
    let seen = false;
    for (const q of others) { if (q === p || !q._sh.has(s)) continue; seen = true; hits.set(q.id ?? q.slug, (hits.get(q.id ?? q.slug) ?? 0) + 1); }
    if (seen) shared++;
  }
  p.sharedPct = p._sh.size ? +((100 * shared) / p._sh.size).toFixed(1) : 0;
  p.similarTo = [...hits.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([page, c]) => ({ page, sharedPct: +((100 * c) / Math.max(1, p._sh.size)).toFixed(1) }));
  let repeated = 0; for (const s of p._sent) for (const q of others) if (q !== p && q._sent.has(s)) { repeated++; break; }
  p.repeatedSentences = repeated;
  if (p.sharedPct >= T.FAIL_SHARED_PCT) p.problems.push({ level: 'FAIL', msg: `near-duplicate: ${p.sharedPct}% of its text also appears in ${p.similarTo[0]?.page}` });
  else if (p.sharedPct >= T.WARN_SHARED_PCT) p.problems.push({ level: 'WARN', msg: `${p.sharedPct}% of its text also appears in ${p.similarTo[0]?.page}` });
  if (repeated >= 6) p.problems.push({ level: 'WARN', msg: `${repeated} sentences are copied word for word from other guides` });
  return p;
}

/** Loads the guides already in `dir` (markdown with frontmatter) as comparison material. */
export function loadSiblings(dir, excludeSlug = '') {
  if (!dir || !fs.existsSync(dir)) return [];
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    if (!/\.mdx?$/.test(f)) continue;
    const slug = f.replace(/\.mdx?$/, '');
    if (slug === excludeSlug) continue;
    const { fm, body } = parseFrontmatter(fs.readFileSync(path.join(dir, f), 'utf8'));
    out.push({ ...analyseText({ slug, title: fm.title ?? slug, description: fm.description ?? '', body }), id: slug });
  }
  return out;
}

/**
 * The gate every generator calls before a guide may be saved or published.
 * Returns the list of blocking reasons (empty = may go on). Only FAIL-level findings block; warnings are returned separately.
 */
export function gateGuide({ slug, title, description, body }, guidesDir) {
  const p = analyseText({ slug, title, description, body });
  compareWith(p, loadSiblings(guidesDir, slug).filter((q) => q.title !== title));
  return { errors: p.problems.filter((x) => x.level === 'FAIL').map((x) => x.msg), warnings: p.problems.filter((x) => x.level === 'WARN').map((x) => x.msg), metrics: { words: p.words, sharedPct: p.sharedPct, top: p.topWords[0] } };
}
