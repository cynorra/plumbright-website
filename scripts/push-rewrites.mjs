// Releases rewritten guides from scripts/data/rewrite-queue.json to the live database.
// Rhythm: irregular, about one guide every two days, now and then two on the same day (never more than 2 a day,
// new posts included). Only slugs listed in "ready" go out: a guide is added there once it has been made original
// (its own comparison, decision table or worked analysis) and its claims are sourced.
//   node scripts/push-rewrites.mjs [--dry-run]
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { guideRow } from "../src/lib/frontmatter.js";

const FILE = "scripts/data/rewrite-queue.json";
// [guides on that day, days until the next release day]: 6 guides over 11 days.
const RHYTHM = [[1, 2], [1, 3], [2, 3], [1, 1], [1, 2]];
const dry = process.argv.includes("--dry-run");
const state = JSON.parse(readFileSync(FILE, "utf8"));
const today = new Date().toISOString().slice(0, 10);

if (state.lastPushed === today) { console.log(`A release already went out on ${today}.`); process.exit(0); }
if (state.nextDate && today < state.nextDate) { console.log(`Next release day is ${state.nextDate}.`); process.exit(0); }
const newToday = readdirSync("src/content/guides")
  .filter((f) => f.endsWith(".md"))
  .filter((f) => guideRow(f, readFileSync(`src/content/guides/${f}`, "utf8")).published_at?.slice(0, 10) === today).length;

const step = (state.step ?? 0) % RHYTHM.length;
// "boost" = number of release days at 2 guides, one day apart, before the normal rhythm resumes.
const boost = state.boost ?? 0;
const [count, gap] = boost > 0 ? [2, 1] : RHYTHM[step];
const slugs = state.queue.filter((s) => state.ready?.includes(s)).slice(0, Math.max(0, Math.min(count, 2 - newToday)));
if (!slugs.length) { console.log(`Nothing to release (${state.queue.length} queued, ${state.ready?.length ?? 0} ready).`); process.exit(0); }

for (const slug of slugs) execFileSync(process.execPath, ["scripts/push-guides.mjs", slug, ...(dry ? ["--dry-run"] : [])], { stdio: "inherit" });
if (dry) process.exit(0);
state.queue = state.queue.filter((s) => !slugs.includes(s));
state.ready = state.ready.filter((s) => !slugs.includes(s));
state.lastPushed = today;
state.nextDate = new Date(Date.parse(today) + gap * 86400000).toISOString().slice(0, 10);
if (boost > 0) state.boost = boost - 1;
else state.step = step + 1;
writeFileSync(FILE, JSON.stringify(state, null, 2) + "\n");
console.log(`Released: ${slugs.join(", ")}. ${state.queue.length} queued, next release day ${state.nextDate}.`);
