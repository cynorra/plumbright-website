import { ceilSafe, requirePositive } from "./util.js";

// All prices are cents. A delivery is charged once, even on a split order.
export function mulchOrders(cuFt, {bag=400, yard=4000, fee=7500, step=0.5, size=2}={}) {
  requirePositive(cuFt, "volume");
  if (![0.5,1].includes(step) || ![1.5,2,3].includes(size)) throw new RangeError("Check package sizes.");
  if (![bag,yard,fee].every(n=>Number.isSafeInteger(n) && n>=0 && n<=1e9) || !bag || !yard)
    throw new RangeError("Use positive prices and a nonnegative delivery fee, in cents.");
  const steps = Math.max(1,ceilSafe(cuFt/(27*step)));
  if (steps>10000) throw new RangeError("Price comparison supports up to 10,000 bulk increments.");
  const offer = n => {
    const yards=n*step;
    const bags=n===steps ? 0 : Math.max(1,ceilSafe((cuFt-27*yards)/size));
    const cents=bags*bag + Math.round(yards*yard) + (n ? fee : 0);
    return {yards,bags,cents};
  };
  const bags=offer(0), bulk=offer(steps);
  let mixed=null;
  for(let n=1;n<steps;n++){
    const candidate=offer(n);
    if (!mixed || candidate.cents<=mixed.cents) mixed=candidate;
  }
  const best=Math.min(bags.cents,bulk.cents,mixed?.cents??Infinity);
  const winners=[bags,bulk,mixed].filter(x=>x?.cents===best);
  const winner=winners.length>1 ? "tie" : best===bags.cents ? "bags" : best===bulk.cents ? "bulk" : "mixed";
  return {bags,bulk,mixed,best,winner};
}
