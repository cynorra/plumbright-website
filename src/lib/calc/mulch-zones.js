import { ceilSafe, requireNonNegative, requirePositive } from "./util.js";

// Adjacent pairs belong to the same bed. Positive balances are movable surplus.
export function zoneOrder(zones,target,bagSize) {
  requirePositive(target,"target depth");
  requirePositive(bagSize,"bag size");
  if(zones.length!==6) throw new RangeError("Use two zones per bed.");
  let area=0, volume=0;
  const balances=zones.map(({areaSqFt,depthIn})=>{
    requireNonNegative(areaSqFt,"zone area");
    requireNonNegative(depthIn,"existing depth");
    area+=areaSqFt;
    volume+=areaSqFt*depthIn;
    return areaSqFt*(depthIn-target)/12;
  });
  requirePositive(area,"combined area");
  function plan(scope) {
    const remaining=balances.slice(),moves=[];
    // Use local material first, then consider moving it between beds.
    for(const pass of scope==="all"?[true,false]:scope==="bed"?[true]:[]){
      for(let from=0;from<6;from++)for(let to=0;to<6;to++){
        if((Math.floor(from/2)===Math.floor(to/2))!==pass)continue;
        const amount=Math.min(remaining[from],-remaining[to]);
        if(amount<=0)continue;
        remaining[from]-=amount;
        remaining[to]+=amount;
        moves.push({from,to,amount});
      }
    }
    const fill=remaining.map(v=>Math.max(0,-v));
    const need=fill.reduce((a,b)=>a+b,0);
    const bags=need===0 ? 0 : Math.max(1,ceilSafe(need/bagSize));
    if(!Number.isSafeInteger(bags))throw new RangeError("Check area, depth and bag size.");
    return {moves,fill,need,bags};
  }
  return {average:volume/area,balances,none:plan("none"),bed:plan("bed"),all:plan("all")};
}

export function zoneStudy() {
  const rows=[];
  for(let mask=0;mask<64;mask++){
    const depths=Array.from({length:6},(_,i)=>mask&(1<<i)?4:2);
    if(depths.reduce((s,d)=>s+d,0)!==18)continue;
    const result=zoneOrder(depths.map(depthIn=>({areaSqFt:24,depthIn})),3,2);
    rows.push({depths,none:result.none.bags,bed:result.bed.bags,all:result.all.bags});
  }
  return rows;
}
