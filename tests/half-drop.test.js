import test from "node:test";
import assert from "node:assert/strict";
import {halfDropPlan} from "../src/lib/calc/half-drop.js";

test("all 26 whole-inch starts and the exact end-of-roll boundary",()=>{
  for(let offset=0;offset<26;offset++){
    const {wallOrder,freeOrder}=halfDropPlan({offset});
    assert.equal(wallOrder.length,4);
    assert.equal(freeOrder.length,offset%13<=5?3:4);
  }
  assert.deepEqual(halfDropPlan().freeOrder.map(row=>row.map(c=>c.position)),[[1,3,5],[2,4,6],[7,8]]);
  assert.equal(halfDropPlan({offset:5}).freeOrder[1][2].end,396);
  assert.equal(halfDropPlan({offset:5.25}).freeOrder.length,4);
  assert.equal(halfDropPlan({length:117}).wallOrder.length,3);
});

test("both cutting orders cover each wall position once and preserve phase",()=>{
  for(const strips of [1,2,7,8,13,40])for(const repeat of [1.25,21,25.25,26])
    for(const offset of [0,repeat-0.25]){
      const params={strips,repeat,offset,length:102,roll:396};
      const {wallOrder,freeOrder}=halfDropPlan(params);
      assert.ok(freeOrder.length<=wallOrder.length);
      for(const plan of [wallOrder,freeOrder]){
        const ids=plan.flat().map(c=>c.position);
        if(plan===freeOrder)ids.sort((a,b)=>a-b);
        assert.deepEqual(ids,Array.from({length:strips},(_,i)=>i+1));
        for(const row of plan){
          let previous=0;
          for(const c of row){
            assert.ok(c.start>=previous && c.end<=396);
            assert.equal(c.end-c.start,102);
            assert.equal(c.start%repeat,(offset+(c.position%2?0:repeat/2))%repeat);
            previous=c.end;
          }
        }
      }
    }
});

test("invalid marks, impossible lengths and unsupported sizes",()=>{
  for(const params of [{offset:26},{offset:-1},{length:0},{roll:118},{repeat:0},{repeat:1.1},{strips:41},{strips:1.5},{length:1}])
    assert.throws(()=>halfDropPlan(params),RangeError);
});
