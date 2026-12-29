import test from "node:test";
import assert from "node:assert/strict";
import { studies } from "../src/lib/gate-study.js";
import { fenceEstimate, splitGate } from "../src/lib/calc/fence.js";

test("gate position changes the frame and concrete, not the picket run", () => {
  const bill = gateStartIn => fenceEstimate({lengthFt:100,gates:1,gateStartIn});
  const a=bill(576), b=bill(577);
  assert.deepEqual([a.posts,a.rails,a.bags80],[14,36,24]);
  assert.deepEqual([b.posts,b.rails,b.bags80],[15,39,26]);
  assert.equal(a.pickets,b.pickets);
  assert.throws(()=>bill(-1),RangeError);
  assert.throws(()=>bill(1153),RangeError);
  assert.equal(bill(0).posts,bill(1152).posts);
  assert.equal(splitGate(696,96,300).left,4);
  assert.equal(splitGate(696,96,300).right,5);
});

test("check every suggested gate position against an independent list of valid marks",()=>{
  assert.deepEqual(studies.map(s=>s.count),[145,13,1022]);
  for (const {feet,rows} of studies) {
    const length=feet*12-48;
    const valid=rows.map(r=>r[1]).filter(x=>x%96===0 || x%96>=length%96 && length%96!==0);
    for (const [,x,y,l,r,posts] of rows) {
      assert.equal(x+y,length);
      assert.equal(posts,2+Math.floor((x+95)/96)+Math.floor((y+95)/96));
      assert.equal(l,rows[y][4]);
      assert.equal(r,rows[y][3]);
      const s=splitGate(length,96,x);
      if(valid.includes(x)) assert.equal(s.extra,0);
      else {
        assert.equal(s.earlier,valid.findLast(v=>v<x));
        assert.equal(s.later,valid.find(v=>v>x));
      }
    }
  }
});
