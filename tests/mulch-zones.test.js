import test from "node:test";
import assert from "node:assert/strict";
import {zoneOrder,zoneStudy} from "../src/lib/calc/mulch-zones.js";

test("all twenty arrangements agree with the independent bed totals",()=>{
  const rows=zoneStudy();
  assert.equal(new Set(rows.map(r=>r.depths.join())).size,20);
  assert.equal(rows.filter(r=>!r.bed).length,8);
  for(const {depths,none,bed,all} of rows){
    assert.equal(none,3);
    assert.equal(all,0);
    assert.equal(bed,[0,2,4].reduce((s,i)=>s+Math.max(0,6-depths[i]-depths[i+1]),0));
  }
});

test("use area weights, share opened bags and retain excess when movement is restricted",()=>{
  const zones=[72,12,0,0,0,0].map((areaSqFt,i)=>({areaSqFt,depthIn:i?4:2}));
  const result=zoneOrder(zones,3,2);
  assert.equal(result.average,192/84);
  assert.equal(result.bed.need,5);
  assert.equal(result.bed.bags,3);
  assert.deepEqual(result.bed.moves,[{from:1,to:0,amount:1}]);
  const small=zoneOrder(zones.map(()=>({areaSqFt:3,depthIn:2})),3,2);
  assert.equal(small.none.bags,1);
  assert.throws(()=>zoneOrder(zones,3,0),RangeError);
  assert.throws(()=>zoneOrder(zones.map(z=>({...z,areaSqFt:0})),3,2),RangeError);
});

test("a transfer never crosses a restricted bed or spends the same surplus twice",()=>{
  const zones=[2,2,2,4,4,4].map(depthIn=>({areaSqFt:24,depthIn}));
  const result=zoneOrder(zones,3,2);
  for(const mode of ["none","bed","all"]){
    const remaining=[...result.balances];
    for(const {from,to,amount} of result[mode].moves){
      assert.ok(remaining[from]>=amount && remaining[to]<=-amount);
      if(mode==="bed")assert.equal(Math.floor(from/2),Math.floor(to/2));
      remaining[from]-=amount;
      remaining[to]+=amount;
    }
    assert.deepEqual(result[mode].fill,remaining.map(x=>Math.max(0,-x)));
  }
});
