import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const logPath = process.argv.slice(2).find(arg=>!arg.startsWith("--"));
const log = logPath ? readFileSync(logPath,"utf8") :
  execFileSync(process.execPath,["scripts/audit-guides.mjs","--strict"],{encoding:"utf8"});
const flags = new Map();
let slug;
for(const line of log.split(/\r?\n/)){
  const start = line.match(/WARN: ([-a-z0-9]+)\.md/);
  if(start){
    slug=start[1];
    flags.set(slug,[]);
  } else if(slug && line.includes("WARN:")){
    flags.get(slug).push(line.split("WARN:").pop().trim().replace(/^Content quality: /,""));
  }
}
const report=readFileSync("guide-readiness.csv","utf8").trim().split(/\r?\n/).slice(1).map(line=>{
  const fields=line.split(",").slice(0,4);
  const warnings=flags.get(fields[0].split("/")[2]) || [];
  const decision=warnings.some(w=>!w.startsWith("short:")) || !Number(fields[2]) ? "Improve" : "Keep";
  return [...fields,decision,'"'+warnings.join(" | ").replaceAll('"','""')+'"',"Pending"].join(",");
});
writeFileSync("guide-readiness.csv",["path,tables,external_domains,calculator,provisional_decision,automated_flags,manual_source_and_math_review",...report].join("\n")+"\n");
console.log(flags.size,"flagged",report.filter(r=>r.includes(",Improve,")).length,"review priorities");
