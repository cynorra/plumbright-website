import test from "node:test";
import assert from "node:assert/strict";
import { tools, estimate } from "../src/lib/calc/project.js";
import { roomPerimeter, wallpaperEstimate } from "../src/lib/calc/wallpaper.js";
import { num, reading, countInput } from "../src/lib/calc/util.js";
import { lineCents } from "../src/lib/calc/planner.js";

test("planner rounds each decimal line to cents before totaling",()=>{
  assert.equal(lineCents({qty:1.005,cents:100}),101);
  assert.equal(lineCents({qty:1.00499,cents:100}),100);
  assert.equal(lineCents({qty:0.5,cents:1}),1);
  assert.equal(lineCents({qty:3,cents:1210}),3630);
  assert.equal(lineCents({qty:1e-7,cents:5000000}),1);
  assert.equal(lineCents({qty:1.5,cents:0}),0);
  for(const qty of [0,-1,Infinity,NaN,Number.MAX_SAFE_INTEGER])
    assert.ok(Number.isNaN(lineCents({qty,cents:100})));
});

test("optional quantities only default on blank input",()=>{
  assert.equal(reading("", "gap", 0),0);
  assert.equal(reading(".125", "gap"),0.125);
  assert.equal(countInput("0","doors"),0);
  for(const v of ["1,2","abc","-1","1e500","Infinity"]) assert.throws(()=>reading(v,"gap",0));
  assert.throws(()=>reading("","waste"));
  assert.throws(()=>countInput("2.5","windows",0));
});

test("malformed measurements cannot silently become valid dimensions",()=>{
  for (const raw of ["","0x10","1,5","1,,200","1e300","NaN","Infinity"]) assert.ok(Number.isNaN(num(raw)));
  assert.equal(num("1,234.5"),1234.5);
  for(const n of [NaN,-1,0,Infinity]){
    assert.throws(()=>roomPerimeter(n,12));
    assert.throws(()=>roomPerimeter(12,n));
  }
  assert.equal(roomPerimeter(10.5,12),45);
  assert.throws(()=>wallpaperEstimate({wallWidthFt:20,heightFt:8,rollWidthIn:20,rollLengthFt:30,doors:0.5}),/whole/);
});
test("sod with 45 rolls per pallet",()=>{
  assert.deepEqual(estimate("sod",[1000,5,10,45]).map(([,v])=>v),[105,3]);
});
const expected = {
  sod:[275,6],"drip-edge":[4],"deck-mud":[2.75,6],"how-many-retaining":[15,4,60],
  "drywall-joint":[6.96,2],"primer-and":[2,3],packages:[11,275,7,280],cuts:[60,0,72,20]
};
for (const [key,[,,values]] of Object.entries(tools)) test(key,()=>{
  assert.deepEqual(estimate(key,values).map(([,v])=>Number(v.toFixed(5))),expected[key]);
  for (const n of [-1,0,NaN,1e100]) assert.throws(()=>estimate(key,[n,...values.slice(1)]));
});
test("first drip edge has no overlap",()=>{
  assert.equal(estimate("drip-edge",[10,0,10,2])[0][1],1);
  assert.equal(estimate("drip-edge",[10.01,0,10,2])[0][1],2);
  assert.throws(()=>estimate("drip-edge",[10,0,10,120]));
});
