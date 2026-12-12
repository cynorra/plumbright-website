// Style gate shared by the guide generators: catches the patterns that make a page read as
// mass-produced (stock AI vocabulary, keyword-stuffed headings and meta, link-engine filler).
// Returns a list of problems; an empty list means the draft passes.
// Keep this file identical across sites (copied into each repo's scripts/lib/).

const HYPE = [
  "delve", "tapestry", "testament to", "realm", "seamless", "seamlessly", "game-changer", "game changer",
  "unleash", "elevate", "empower", "supercharge", "revolutionize", "revolutionary",
  "groundbreaking", "cutting-edge", "ever-evolving", "ever-changing", "bustling", "vibrant",
  "in today's", "look no further", "whether you're", "whether you are a", "dive into", "let's dive",
  "navigate the", "navigating the", "embark", "journey", "unparalleled", "masterpiece", "iconic",
  "it's important to note", "it is important to note", "it's worth noting", "in conclusion",
  "plays a crucial role", "plays a vital role", "a crucial role", "a pivotal role", "pivotal",
  "the ultimate guide", "comprehensive guide", "everything you need to know", "without further ado",
];
const STOCK_OPENERS = /^(master|unlock|discover|dive into|explore|learn everything|uncover|elevate)\b/i;
const DANGLING_END = /\s(a|an|the|and|or|for|to|of|in|on|with|by|from|its|their|your|how|what|when|which)\.$/i;

const plain = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;|&#\d+;/gi, " ");

export function styleProblems({ title = "", description = "", body = "" }) {
  const out = [];
  const text = plain(body);
  const lower = ` ${text.toLowerCase().replace(/\s+/g, " ")} `;
  const hits = HYPE.filter((w) => lower.includes(w.includes(" ") || w.endsWith("'s") ? w : ` ${w}`));
  // One stray word is fine; a cluster is the machine voice reviewers notice.
  if (hits.length >= 3) out.push(`stock AI phrasing (${hits.slice(0, 6).join(", ")}): write it plainly`);
  const titleHits = HYPE.filter((w) => title.toLowerCase().includes(w));
  if (titleHits.length) out.push(`title uses stock phrasing (${titleHits.join(", ")})`);
  if (STOCK_OPENERS.test(description.trim())) out.push('meta description opens with a stock verb (Master/Unlock/Discover...): say what the page covers');
  if (DANGLING_END.test(description.trim())) out.push("meta description ends on a dangling word (cut off mid-phrase)");
  if (/For related coverage, see our guide on/i.test(body)) out.push('"For related coverage, see our guide on" filler: link inside a real sentence instead');
  if (/(?:^|[.!?]\s+)(?:If you need the|If you(?:'re| are) looking for)\b/.test(text)) out.push('search-phrase filler ("If you need the ... / If you\'re looking for ...")');
  // Headings in HTML or Markdown.
  const heads = [
    ...[...body.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map((m) => m[1].replace(/<[^>]+>/g, "").trim()),
    ...[...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim()),
  ];
  const lowerHeads = heads.filter((h) => /^[a-z]/.test(h));
  if (lowerHeads.length) out.push(`headings that are bare search phrases: ${lowerHeads.slice(0, 3).join(" | ")}`);
  const seen = new Map();
  for (const h of heads) { const k = h.toLowerCase(); seen.set(k, (seen.get(k) || 0) + 1); }
  // Short labels repeated on purpose ("Myth", "Fact", "Example") are fine; long repeated headings are template output.
  const dupHeads = [...seen].filter(([k, n]) => n > 1 && k.split(/\s+/).length >= 4).map(([k]) => k);
  if (dupHeads.length) out.push(`repeated headings: ${dupHeads.slice(0, 3).join(" | ")}`);
  // Same sentence opener over and over ("Additionally, ...", "Moreover, ...").
  const connectors = (text.match(/(?:^|[.!?]\s+)(Additionally|Moreover|Furthermore|Ultimately|Overall|In addition|Notably|Importantly),/g) || []).length;
  if (connectors >= 4) out.push(`${connectors} sentences open with Additionally/Moreover/Furthermore-type connectors`);
  return out;
}

// Off-topic sections: autocomplete for a seed like "us history" also returns "american history x
// how to watch" or "check us travel history". A writer told to cover search queries can bolt those
// on as sections, which turns a trivia page into keyword spam. Flags an H2/H3 built around an
// errand (watch, stream, download, log in, tickets...) that the article's title is not about.
// Opt-in: gaming and software guides legitimately have "download" or "where to watch" sections.
const ERRAND = /\b(?:how|where) to (?:watch|stream|rent|download|log ?in|sign in|buy tickets|check (?:my|your|us))\b|\b(?:netflix|hulu|near me|travel history|lyrics|cast of|streaming)\b/i;
export function offTopicSections({ title = "", body = "" }) {
  const t = title.toLowerCase();
  const heads = [...body.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map((m) => plain(m[1]).trim())
    .concat([...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].trim()));
  return heads.filter((h) => { const m = h.match(ERRAND); return m && !t.includes(m[0].toLowerCase()); })
    .map((h) => `off-topic section "${h}": it answers a different search than the title; drop it`);
}
