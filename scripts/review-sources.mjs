import { localLiveArticles } from "../src/lib/articles-source.js";
import { writeFileSync } from "node:fs";
const refs = new Map();
for(const {slug,body_md} of localLiveArticles()){
  for(const [,url] of body_md.matchAll(/\]\((https?:\/\/[^\s)]+)\)/g)){
    if(!refs.has(url)) refs.set(url,new Set());
    refs.get(url).add(slug);
  }
}
const queue=[...refs.keys()], results=[];
async function check(){
  while(queue.length){
    const url=queue.shift();
    let status,finalUrl,title;
    try {
      const r=await fetch(url,{signal:AbortSignal.timeout(18000)});
      status=r.status;
      finalUrl=r.url;
      if(r.headers.get("content-type")?.includes("html")){
        const reader=r.body.getReader();
        let html="";
        while(html.length<65536 && !html.includes("</title>")){
          const {done,value}=await reader.read();
          if(done)break;
          html+=Buffer.from(value).toString();
        }
        await reader.cancel();
        title=html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1]?.trim();
      } else await r.body?.cancel();
    } catch(e){ status=e.cause?.code || e.name; }
    const needsAccessCheck=status!==200 || /not served|access denied|just a moment|attention required|not found|^error/i.test(title||"");
    results.push({url,status,finalUrl,title,needsAccessCheck,guides:[...refs.get(url)]});
  }
}
await Promise.all(Array.from({length:5},check));
writeFileSync("source-review.json",JSON.stringify(results.sort((a,b)=>a.url.localeCompare(b.url)),null,2)+"\n");
console.log(results.length,"links",results.filter(r=>r.status!==200).map(r=>[r.status,r.url]));
