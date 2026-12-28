import { fetchLiveArticles, localLiveArticles } from "../src/lib/articles-source.js";
import { guideRow } from "../src/lib/frontmatter.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const remote=await fetchLiveArticles();
const local=localLiveArticles();
assert.equal(remote.length,local.length,"Check missing or extra published guides");
assert.ok(remote.length);
const equal=(a,b)=>["title","description","body_md","tool","author_slug"].every(k=>
  a[k].replaceAll("\r","").trim()===b[k].replaceAll("\r","").trim()
) && Date.parse(a.published_at)===Date.parse(b.published_at);
const changes=[], conflicts=[];
for(const current of remote){
  const target=local.find(x=>x.slug===current.slug);
  assert.ok(target,"Missing local guide "+current.slug);
  if(equal(current,target)) continue;
  const name=current.slug+".md";
  const base=guideRow(name,execFileSync("git",["show","HEAD:src/content/guides/"+name],{encoding:"utf8"}));
  if(!equal(current,base)) conflicts.push(current.slug);
  else changes.push(current.slug);
}
if(process.argv.includes("--backup")){
  mkdirSync(".publication-backups",{recursive:true});
  const path=".publication-backups/articles-"+Date.now()+".json";
  writeFileSync(path,JSON.stringify(remote,null,2),{flag:"wx"});
  console.log("Published guide backup",path);
}
console.log({published:remote.length,changed:changes.length,conflicts});
assert.equal(conflicts.length,0,"Review concurrent changes");
if(process.argv.includes("--require-match")) assert.equal(changes.length,0,"Supabase differs from local guides");
