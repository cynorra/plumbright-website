import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {sketch,sectionHeadings} from "../src/lib/guide-sketch.js";
import {scenarios} from "../src/lib/calc/guide-scenarios.js";

test("Illustrations attach to the article that supplies their measurements",()=>{
  assert.equal(Object.keys(sectionHeadings).length,18);
  const titles=new Set();
  for(const [slug,h] of Object.entries(sectionHeadings)){
    const article=readFileSync("src/content/guides/"+slug+".md","utf8");
    assert.ok(article.includes("## "+h+"\n"),slug);
    assert.ok(!scenarios[slug]);
    const {title,svg,note}=sketch(slug);
    titles.add(title);
    assert.match(svg,/<rect/);
    assert.doesNotMatch(svg+note,/undefined|NaN|Infinity/);
  }
  assert.equal(titles.size,18);
});

test("Every slider produces distinct diagrams and finite dimensions",()=>{
  let count=0;
  for(const [slug,s] of Object.entries(scenarios)){
    if(["carpet-padding-thickness-and-density-rebond-guide","how-many-sheets-of-drywall-for-a-12x12-room"].includes(slug))continue;
    const states=new Set();
    for(const x of s.values){
      const {svg,note}=sketch(slug,x,...s.calculate(x));
      assert.doesNotMatch(svg+note,/undefined|NaN|Infinity|width="-|height="-/,slug);
      states.add(svg+note);
    }
    assert.equal(states.size,s.values.length,slug);
    count++;
  }
  assert.equal(count,37);
});

test("A seventh roof run at 49 ft requires a fourth roll",()=>{
  const key="roofing-underlayment-rolls-per-square-synthetic-vs-felt";
  for(const [length,rolls] of [[48,3],[49,4]]){
    const {svg}=sketch(key,length,...scenarios[key].calculate(length));
    assert.equal((svg.match(/fill="#c9d9df"/g)||[]).length,rolls);
  }
});
