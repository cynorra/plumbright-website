import { chromium } from "playwright-core";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import assert from "node:assert/strict";
import { scenarios } from "../src/lib/calc/guide-scenarios.js";
import { sketch } from "../src/lib/guide-sketch.js";
let checkedPoints=0;

const root = resolve("dist");
const file = path => resolve(root, "."+decodeURIComponent(path)+(path.endsWith("/")?"index.html":""));
const read = path => readFileSync(file(path),"utf8");
const paths = Array.from(read("/sitemap-0.xml").matchAll(/<loc>([^<]+)/g),m=>new URL(m[1]).pathname);
const publisher = read("/ads.txt").match(/pub-\d+/)[0];
const issues = new Set(), seen = new Set();
const guides = [];
const {createServer} = await import("node:http");
const server = createServer((req,res)=>{
  const f=file(new URL(req.url,"http://localhost").pathname);
  if(!f.startsWith(root+sep)||!existsSync(f)||!f.includes(".")) return res.writeHead(404).end();
  res.setHeader("Content-Type",({js:"text/javascript",css:"text/css",html:"text/html; charset=utf-8",svg:"image/svg+xml",webp:"image/webp",woff2:"font/woff2"})[f.split(".").pop()]||"application/octet-stream");
  res.end(readFileSync(f));
});
const live=process.argv.includes("--live");
if(!live) await new Promise(done=>server.listen(0,"127.0.0.1",done));
const origin = live ? "https://materialguides.com" : "http://127.0.0.1:"+server.address().port;
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome",args:live?[]:["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"]});
try {
  const context = await browser.newContext({viewport:{width:375,height:810}});
  const page = await context.newPage();
  if(live) await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(url.origin===origin && route.request().method()==="GET") return route.continue();
    if(/googlesyndication|doubleclick|googleadservices/.test(url.hostname)) issues.add("Unexpected ad request");
    return route.abort();
  });
  page.on("response",r=>{
    if(r.url().startsWith(origin+"/") && r.status()>=400) issues.add(r.status()+" "+r.url());
  });
  page.setDefaultTimeout(20000);
  page.on("pageerror",e=>issues.add(page.url()+" "+e.message));
  await page.addInitScript(()=>localStorage.setItem("materialguides_consent_accepted","true"));
  for(const path of paths){
    console.log(path); await page.goto(origin+path,{waitUntil:"domcontentloaded"});
    const info = await page.evaluate(()=>({
      title:document.title,description:document.querySelector('meta[name="description"]')?.content,
      h1:document.querySelectorAll("h1").length,
      canonical:document.querySelector("link[rel=canonical]")?.href,
      publisher:document.querySelector('meta[name="google-adsense-account"]')?.content,
      ad:!!document.querySelector("#adsense-js, #cookie-consent-banner") || document.documentElement.innerHTML.includes("adsbygoogle.js"),
      tables:document.querySelectorAll("main table").length,
      sources:new Set([...document.querySelectorAll('main a[href^="https://"]')].map(a=>a.hostname).filter(h=>!h.endsWith("materialguides.com"))).size,
      links:[...document.links].filter(a=>["127.0.0.1","materialguides.com"].includes(a.hostname)).map(a=>a.pathname)
    }));
    for(const v of [info.title,info.description]){
      if(!v || seen.has(v)) issues.add(path+" duplicate/missing metadata");
      seen.add(v);
    }
    if(info.canonical!=="https://materialguides.com"+path || info.h1!==1 || info.publisher!=="ca-"+publisher || info.ad) issues.add(path+" head");
    for(const link of info.links) if(!existsSync(file(link))) issues.add(path+" -> "+link);
    const scenario=scenarios[path.split("/")[2]];
    if(path.startsWith("/guides/") && path!=="/guides/"){
      const drawing=page.locator("article [data-guide-sketch], article [data-wall-plan], article [data-pad-plan]");
      await drawing.waitFor({state:"visible",timeout:6000});
      const visual=await drawing.evaluate(el=>{
        const group=el.querySelector("g");
        if(!group)return null;
        const {x,y,width,height}=group.getBBox();
        return {slug:el.dataset.guideSketch,note:el.querySelector("figcaption").textContent,
          clipped:x<-.5 || y<-.5 || x+width>300.5 || y+height>106.5 || !width};
      });
      if(visual){
        assert.equal(visual.slug,path.split("/")[2]);
        if(visual.clipped)issues.add(path+" diagram bounds");
        if(!scenario)assert.equal(visual.note,sketch(visual.slug).note);
      }
    }
    if(scenario){
      const box=page.locator("article [data-scenario]");
      await box.waitFor({state:"attached",timeout:6000});
      const readings=await box.evaluate((el,slug)=>{
        const input=el.querySelector("input");
        const read=()=>[el.querySelector("output"),...el.querySelectorAll("[data-answer]")].map(node=>node.textContent);
        const before=read();
        const values=[];
        const figure=el.querySelector("[data-guide-sketch]");
        const captions=[];
        for(let v=Number(input.min);v<=Number(input.max);v+=Number(input.step)){
          input.value=String(v);
          input.dispatchEvent(new Event("input",{bubbles:true}));
          if(figure)captions.push(figure.querySelector("figcaption").textContent);
          if(slug==="carpet-padding-thickness-and-density-rebond-guide"){
            const strips=[...el.querySelectorAll("[data-used]")];
            const total=strips.reduce((sum,s)=>sum+parseFloat(s.style.width)*19/100,0);
            if(strips.length!==2 || !Number.isFinite(total) || Math.abs(total-Math.min(v,38))>.001)
              throw Error("Pad cut length at "+v);
          }
          if(slug==="how-many-sheets-of-drywall-for-a-12x12-room"){
            const labels=[...el.querySelectorAll("[data-half]")].map(h=>h.textContent);
            if(new Set(labels).size!==8 || labels.filter(l=>parseInt(l)>=13).length!==v ||
              Math.max(...labels.map(l=>parseInt(l)))!==12+Math.ceil(v/2))
              throw Error("Half-sheet inventory at "+v);
          }
          values.push(read());
        }
        el.querySelector("button").click();
        return {before,values,after:read(),captions};
      },path.split("/")[2]);
      assert.deepEqual(readings.before,readings.after,path+" reset");
      const expectedNotes=scenario.values.map(x=>sketch(path.split("/")[2],x,...scenario.calculate(x))?.note).filter(Boolean);
      assert.deepEqual(readings.captions,expectedNotes,path+" diagram labels");
      assert.deepEqual(readings.values,scenario.values.map(x=>[x,...scenario.calculate(x)].map(n=>
        (Object.is(n,-0) ? 0 : n).toLocaleString("en-US",{maximumFractionDigits:4}))),path+" scenario outputs");
      checkedPoints+=readings.values.length;
    }
    const studies = {
      "/guides/tile-waste-factor-by-layout/":["Short by 1","layout uses 22. 2 whole tiles left","4"],
      "/guides/flooring-waste-factor/":["53 planks in 8 cartons","Along A 53 planks in 9 cartons","6"],
      "/guides/4x8-vs-4x12-drywall/":["18 sheets cover 576","10 sheets cover 320","96"]
    };
    if (studies[path]) {
      const [initial,changed,value]=studies[path];
      const study=page.locator("#room-study");
      await study.locator("[data-results]").getByText(initial,{exact:false}).first().waitFor({timeout:10000});
      if(path.includes("drywall")) await study.locator("select").first().selectOption("96");
      await study.locator("select").last().selectOption(value);
      assert.ok((await study.innerText()).includes(changed),path);
    }
    if(path==="/guides/how-deep-should-mulch-be/"){
      const zones=page.locator("#mulch-zones");
      await zones.scrollIntoViewIfNeeded();
      await page.waitForSelector("astro-island:not([ssr]) #mulch-zones");
      const list=zones.locator("#zone-list");
      assert.match(await list.innerText(),/Buy 2 bags/);
      for(const [name,n] of [["Leave in place",3],["Across beds",0],["Pair deep with thin",0],["Group deep patches",2]]){
        await zones.getByRole("button",{name:new RegExp(name)}).click();
        assert.ok((await list.innerText()).includes("Buy "+n+" bags"));
      }
      await zones.locator("#mz-bag").fill("0");
      await zones.getByRole("alert").waitFor();
      await zones.locator("#mz-bag").fill("2");
    }
    if(path==="/guides/wallpaper-accent-wall-pattern-drop-waste-guide/"){
      const layout=page.locator("#half-drop-plan");
      await layout.scrollIntoViewIfNeeded();
      await page.waitForSelector("astro-island:not([ssr]) #half-drop-plan");
      for(const [inch,n] of [[5,3],[6,4],[13,3]]){
        await layout.getByRole("button",{name:"Example at "+inch+" in"}).click();
        assert.ok((await layout.locator("#hd-count").innerText()).includes("Reordered: "+n));
      }
      await layout.locator("#hd-4").fill("26");
      await layout.getByRole("alert").waitFor();
      await layout.getByRole("button",{name:"Example at 0 in"}).click();
    }
    if(path==="/guides/drip-edge-calculator-how-many-pieces-for-roof/"){
      const layout=page.locator("#edge-cuts");
      await layout.scrollIntoViewIfNeeded();
      await page.waitForSelector("astro-island:not([ssr]) #edge-cuts");
      const stock=layout.locator("#edge-order strong");
      for(const [inch,n] of [[460,16],[462,14],[480,14]]){
        await layout.getByRole("button",{name:inch+" in eaves"}).click();
        assert.equal(await stock.innerText(),n+" stock lengths before reserve");
      }
      await layout.getByRole("checkbox").check();
      assert.match(await stock.innerText(),/^15 /);
      await layout.getByRole("button",{name:"Enter my own measurements"}).click();
      await layout.locator("#edge-rake").fill("0");
      await layout.getByRole("alert").waitFor();
      await layout.getByRole("button",{name:"Return to the 136 ft comparison"}).click();
    }
    if(path==="/guides/sod-roll-vs-sod-square-coverage-calculator/"){
      const layout=page.locator("#sod-layout");
      await layout.scrollIntoViewIfNeeded();
      await page.waitForSelector("astro-island:not([ssr]) #sod-layout");
      assert.match(await layout.innerText(),/32 ft runs · 52 rolls/);
      await layout.locator("select").first().selectOption("2");
      assert.match(await layout.innerText(),/Row 4, start/);
      await layout.getByRole("button",{name:"25 × 100 ft"}).click();
      assert.match(await layout.innerText(),/100 ft runs · 260 rolls/);
      await layout.locator("#sod-side-0").fill("25.2");
      await layout.getByRole("alert").waitFor();
      await layout.getByRole("button",{name:"15 × 32 ft"}).click();
    }
    if(path==="/project-planner/"){
      await page.waitForSelector("main astro-island:not([ssr]) form");
      await page.getByPlaceholder("Floor tile, box").fill("Tiles");
      await page.getByLabel("Quantity",{exact:true}).fill("3");
      await page.getByLabel("Price per unit ($)").fill("12.10");
      await page.getByRole("button",{name:"Add material"}).click();
      await page.getByText("Materials total $36.30").waitFor();
      await page.reload();
      await page.getByText("Materials total $36.30").waitFor();
      const second = await page.context().newPage();
      await second.goto(page.url());
      await second.getByText("Materials total $36.30").waitFor();
      await second.getByPlaceholder("Floor tile, box").fill("Pending item");
      const pending=page.waitForEvent("download");
      await page.getByRole("button",{name:"Download CSV"}).click();
      const csv=readFileSync(await (await pending).path(),"utf8");
      assert.match(csv,/"Tiles",3,12\.10?,36\.30?/);
      assert.match(csv,/Total,,,36\.30?$/);
      await page.emulateMedia({media:"print"});
      assert.ok((await page.pdf()).length>1000);
      await page.emulateMedia({media:"screen"});
      await page.getByRole("button",{name:"Remove",exact:true}).click();
      await second.getByText("Materials total $0.00").waitFor();
      assert.equal(await second.getByPlaceholder("Floor tile, box").inputValue(),"Pending item");
      await second.close();
      await page.getByPlaceholder("Floor tile, box").fill("Gravel");
      await page.getByLabel("Quantity",{exact:true}).fill("1.005");
      await page.getByLabel("Price per unit ($)").fill("1.00");
      await page.getByRole("button",{name:"Add material"}).click();
      const total=await page.getByText(/^Materials total/).innerText();
      if(!total.includes("$1.01")) issues.add("Half-cent rounding: "+total);
      await page.getByRole("button",{name:"Remove",exact:true}).click();
    }
    if(/^\/[^/]+-calculator\/$/.test(path)){
      const input=page.locator('main input[inputmode=decimal]').first();
      await page.waitForSelector("main astro-island:not([ssr]) input[inputmode=decimal]");
      if(path==="/mulch-calculator/"){
        const quote=page.locator("#mulch-order");
        await page.locator("#mu-l").fill("35");
        await page.locator("#mu-w").fill("17");
        assert.ok((await quote.innerText()).includes("$299.00"));
        await page.locator("#mu-fee").fill("80");
        assert.ok((await quote.innerText()).includes("Lowest price · $300.00"));
        await page.getByRole("button",{name:"Reset",exact:true}).first().click();
      }
      if(path==="/fence-calculator/"){
        const start=page.locator("#fc-start");
        await start.fill("576");
        assert.match(await page.locator("#gate-result").innerText(),/6 bays left .* 6 right/);
        await start.fill("577");
        await page.waitForURL(/start=577/);
        await page.reload();
        await page.locator("#gate-result").filter({hasText:"576 in and 672 in"}).waitFor();
        await start.fill("1153");
        await page.locator("main [role=alert]").first().waitFor();
        await start.fill("");
      }
      if(await page.locator("main [role=alert]").count()) issues.add(path+" default inputs");
      for(const bad of ["-1","0","","1,2","1e500","abc"]){
        await input.fill(bad);
        if(!await page.locator("main [role=alert]").count()) issues.add(path+" accepted "+JSON.stringify(bad));
      }
      await input.fill("13.25");
      await page.waitForURL(/13\.25/);
      await page.reload();
      await page.waitForFunction(()=>document.querySelector('main input[inputmode=decimal]')?.value==="13.25");
      await page.getByRole("button",{name:"Reset",exact:true}).first().click();
      await page.waitForURL(origin+path);
    }
    for(const width of [375,1366]){
      await page.setViewportSize({width,height:810});
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) issues.add(path+" overflow "+width);
    }
    await page.setViewportSize({width:375,height:810});
    if(path.startsWith("/guides/") && path!=="/guides/") guides.push([path,info.tables,info.sources,info.links.find(x=>x.endsWith("-calculator/"))||"-"].join(","));
  }
  writeFileSync("guide-readiness.csv",["path,tables,external_domains,calculator",...guides].join("\n")+"\n");
  await import("./guide-review.mjs");
  assert.equal(checkedPoints,Object.values(scenarios).reduce((sum,s)=>sum+s.values.length,0));
  console.log(paths.length,"pages",guides.length,"guides",checkedPoints,"scenario inputs", [...issues]);
  assert.equal(issues.size,0);
} finally { if(!live) server.close(); await browser.close(); }
