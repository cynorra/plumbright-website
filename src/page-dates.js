// The real content dates of every non-guide page, in one place.
// Pages show these dates and the sitemap's <lastmod> uses them, so search
// engines (Bing in particular) recrawl a page only when its content changed.
// Change a page's date ONLY when you change what the page says.
// Guides keep their dates in their own frontmatter (published / updated).

export const PAGE_DATES = {
  "/": { published: "2026-10-13", updated: "2026-12-28" },
  "/concrete-calculator/": { published: "2026-10-13", updated: "2026-12-21" },
  "/tile-calculator/": { published: "2026-10-13", updated: "2026-12-23" },
  "/paint-calculator/": { published: "2026-10-13", updated: "2026-12-21" },
  "/flooring-calculator/": { published: "2026-10-13", updated: "2026-12-23" },
  "/drywall-calculator/": { published: "2026-10-13" },
  "/gravel-calculator/": { published: "2026-10-13" },
  "/deck-calculator/": { published: "2026-10-13" },
  "/stair-calculator/": { published: "2026-10-13", updated: "2026-12-23" },
  "/roofing-calculator/": { published: "2026-10-13", updated: "2026-12-21" },
  "/square-footage-calculator/": { published: "2026-10-13", updated: "2026-12-21" },
  "/calculators/": { published: "2026-10-13", updated: "2026-12-21" },
  "/mulch-calculator/": { published: "2026-10-14", updated: "2026-12-29" },
  "/fence-calculator/": { published: "2026-10-14", updated: "2026-12-29" },
  "/brick-calculator/": { published: "2026-10-14" },
  "/wallpaper-calculator/": { published: "2026-10-14", updated: "2026-12-29" },
  "/carpet-calculator/": { published: "2026-10-14", updated: "2026-12-23" },
  "/guides/": { published: "2026-10-13" },
  "/about/": { published: "2026-10-13", updated: "2026-12-28" },
  "/author/eren-simsir/": { published: "2026-10-13", updated: "2026-12-28" },
  "/contact/": { published: "2026-10-13", updated: "2026-12-28" },
  "/methodology/": { published: "2026-10-13", updated: "2026-12-29" },
  "/editorial-policy/": { published: "2026-10-13", updated: "2026-12-28" },
  "/project-planner/": { published: "2026-12-28" },
  "/research/": { published: "2026-12-28", updated: "2026-12-29" },
  "/privacy/": { published: "2026-10-13", updated: "2026-12-28" },
  "/terms/": { published: "2026-10-13", updated: "2026-12-28" },
  "/disclaimer/": { published: "2026-10-13", updated: "2026-12-28" },
};

/** { published: Date, updated?: Date } for a path. */
export function pageDates(path) {
  const d = PAGE_DATES[path];
  if (!d) throw new Error(`No date for ${path} in src/page-dates.js`);
  return {
    published: new Date(d.published),
    updated: d.updated ? new Date(d.updated) : undefined,
  };
}

/** The date that should appear as <lastmod>: updated if set, else published. */
export function lastModified(path) {
  const d = PAGE_DATES[path];
  return d ? d.updated ?? d.published : undefined;
}
