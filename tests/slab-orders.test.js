import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("Slab and edge orders use raw volume, 10% extra and 0.60 ft³ per bag",()=>{
  const md=readFileSync("src/content/guides/concrete-slab-thickness.md","utf8");
  let slabs=0, edges=0;
  for(const [,w,h,row] of md.matchAll(/<tr><td>(\d+) × (\d+) ft<\/td>(.*?)<\/tr>/g)){
    const orders=[...row.matchAll(/([\d.]+) yd³ \/ (\d+)/g)];
    orders.forEach(([,yards,bags],i)=>{
      const units=w*h*(4+i)*11;
      assert.equal(yards,(units/3240).toFixed(2));
      assert.equal(+bags,Math.ceil(units/72));
      slabs++;
    });
    const edge=row.match(/([\d.]+) cu ft<\/td><td>(\d+)/);
    if(edge){
      const area=w*h-(w-2)*(h-2);
      assert.equal(edge[1],(area/3).toFixed(1));
      assert.equal(+edge[2],Math.ceil(area*11/18));
      edges++;
    }
  }
  assert.equal(slabs,24);
  assert.equal(edges,6);
});
