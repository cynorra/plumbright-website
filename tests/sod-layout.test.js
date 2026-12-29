import test from "node:test";
import assert from "node:assert/strict";
import { sodLayout } from "../src/lib/calc/sod-layout.js";

test("all nine 480 sq ft shapes and the pallet boundary",()=>{
  const pairs=[];
  for(let a=10;a<=200;a++)for(let b=a;b<=200;b++){
    if(a*b===1920) pairs.push([sodLayout(a/2,b/2).total,sodLayout(b/2,a/2).total]);
  }
  assert.deepEqual(pairs,[[48,58],[50,48],[48,52],[53,48],[48,49],[50,48],[48,52],[49,48],[48,50]]);
  assert.equal(sodLayout(25,100).total,250);
  assert.equal(sodLayout(100,25).total,260);
  assert.equal(sodLayout(50,50).total,250);
  assert.deepEqual(sodLayout(15,32).rolls[0].pieces.map(p=>p.x),[0,12.5]);
  assert.equal(sodLayout(32,15).rolls[0].left,0.5);
});

test("every permitted layout conserves area and fits each cut into one roll",()=>{
  for(let a=5;a<=100;a+=0.5)for(let b=5;b<=100;b+=0.5){
    const p=sodLayout(a,b);
    assert.equal(p.total*10,a*b+p.edgeLoss+p.endLoss);
    for(const row of p.rows)assert.equal(row.pieces.reduce((s,v)=>s+v.length,0),a);
    for(const roll of p.rolls){
      assert.ok(roll.left>=0);
      assert.equal(roll.pieces.reduce((s,v)=>s+v.length,roll.left),5);
    }
  }
  for(const bad of [0,4.5,5.2,101,Infinity,NaN]) assert.throws(()=>sodLayout(bad,20),RangeError);
});
