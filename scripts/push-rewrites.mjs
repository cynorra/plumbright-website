// Releases the next rewritten guide from scripts/data/rewrite-queue.json to the live database.
// Rule: at most 2 guides go live per day (new posts + rewrites), so this sends at most ONE rewrite a day.
//   node scripts/push-rewrites.mjs [--dry-run]
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { guideRow } from "../src/lib/frontmatter.js";

const FILE = "scripts/data/rewrite-queue.json";
const dry = process.argv.includes("--dry-run");
const state = JSON.parse(readFileSync(FILE, "utf8"));
const today = new Date().toISOString().slice(0, 10);

if (!state.queue.length) { console.log("Rewrite queue is empty."); process.exit(0); }
if (state.lastPushed === today) { console.log(`A rewrite already went out on ${today}.`); process.exit(0); }
const newToday = readdirSync("src/content/guides")
  .filter((f) => f.endsWith(".md"))
  .filter((f) => guideRow(f, readFileSync(`src/content/guides/${f}`, "utf8")).published_at?.slice(0, 10) === today).length;
if (newToday >= 2) { console.log(`${newToday} guides already dated ${today}; daily limit reached.`); process.exit(0); }

const slug = state.queue[0];
execFileSync(process.execPath, ["scripts/push-guides.mjs", slug, ...(dry ? ["--dry-run"] : [])], { stdio: "inherit" });
if (dry) process.exit(0);
state.queue.shift();
state.lastPushed = today;
writeFileSync(FILE, JSON.stringify(state, null, 2) + "\n");
console.log(`Rewrite sent: ${slug}. ${state.queue.length} left.`);
