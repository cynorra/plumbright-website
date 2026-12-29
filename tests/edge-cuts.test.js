import test from "node:test";
import assert from "node:assert/strict";
import {edgeCuts,equalEdges} from "../src/lib/calc/edge-cuts.js";

test("all 85 layouts conserve footage, laps and profile assignments",()=>{
  const layouts=equalEdges();
  assert.equal(layouts.length,85);
  assert.deepEqual([14,15,16].map(n=>layouts.filter(r=>r.shared===n).length),[35,25,25]);
  assert.equal(layouts.filter(r=>r.separate>r.shared).length,26);
  for(const {eave,rake} of layouts) for(const separate of [true,false]){
    const p=edgeCuts(eave,rake,separate);
    const cuts=p.bins.flatMap(b=>b.cuts);
    assert.equal(p.edge,1632);
    assert.equal(new Set(cuts.map(c=>c.id)).size,6);
    assert.equal(cuts.reduce((s,c)=>s+c.size,0)+117*p.full,p.edge);
    for(const b of p.bins){
      assert.ok(b.used<=120);
      if(separate)assert.equal(new Set(b.cuts.map(c=>c.type)).size,1);
    }
    // Independent optimum: partition identical eave and rake ends by count.
    const a=cuts.find(c=>c.type==="E").size,b=cuts.find(c=>c.type==="R").size;
    function minimum(e,r){
      if(!e&&!r)return 0;
      let best=e+r;
      for(let i=0;i<=e;i++)for(let j=0;j<=r;j++){
        if(i+j && i*a+j*b<=120 && !(separate && i*j))best=Math.min(best,1+minimum(e-i,r-j));
      }
      return best;
    }
    assert.equal(p.bins.length,minimum(2,4));
  }
});

test("paired ends crossing the half-stock boundary",()=>{
  assert.equal(edgeCuts(460,178).stock,16);
  assert.equal(edgeCuts(462,177).stock,14);
  assert.equal(edgeCuts(480,168,true).stock,15);
  assert.equal(edgeCuts(120,120).stock,6);
  assert.equal(edgeCuts(120,120).full,0);
  for(const bad of [0,-1,12.1,NaN,Infinity])assert.throws(()=>edgeCuts(bad,120));
});
