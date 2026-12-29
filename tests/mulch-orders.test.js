import test from "node:test";
import assert from "node:assert/strict";
import { mulchOrders } from "../src/lib/calc/mulch-orders.js";
import { mulchStudy } from "../src/lib/mulch-study.js";
import { mulchEstimate } from "../src/lib/calc/mulch.js";

test("compare all 2160 rows with a separate search over bag counts",()=>{
  for(const {step,rows,counts} of mulchStudy){
    assert.equal(counts.mixed,288);
    for(const [area,,bags,,yards,,,,,best] of rows){
      assert.equal(bags,Math.ceil(area/8));
      assert.equal(yards,Math.ceil(area/(108*step))*step);
      let min=Infinity;
      for(let b=0;b<=bags;b++){
        const y=Math.max(0,Math.ceil((area-8*b)/(108*step))*step);
        min=Math.min(min,400*b+4000*y+(y?7500:0));
      }
      assert.equal(best,min);
    }
  }
});

test("a single square foot can change the least expensive order",()=>{
  const price=area=>mulchOrders(area/4);
  assert.equal(price(594).winner,"bulk");
  assert.deepEqual(price(595).mixed,{yards:5.5,bags:1,cents:29900});
  assert.equal(price(627).winner,"tie");
  assert.equal(price(649).best,31900);
  assert.equal(mulchOrders(595/4,{step:1}).winner,"bags");
  const top=mulchEstimate({areaSqFt:594.001,depthIn:4,existingIn:1});
  assert.equal(mulchOrders(top.exactCuFt).bulk.yards,6);
  assert.equal(mulchOrders(13.5,{yard:4001,fee:0,size:3}).bulk.cents,2001);
  assert.throws(()=>mulchOrders(1,{fee:-1}),RangeError);
  assert.throws(()=>mulchOrders(1e12),RangeError);
});
