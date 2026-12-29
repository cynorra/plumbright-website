import { mulchOrders } from "./calc/mulch-orders.js";

export const mulchStudy = [0.5,1].map(step => {
  const counts = {bags:0,bulk:0,mixed:0,tie:0};
  const rows = Array.from({length:1080}, (_,i)=>{
    const area=i+1;
    const {bags,bulk,mixed,best,winner}=mulchOrders(area/4,{step});
    counts[winner]++;
    return [area,step,bags.bags,bags.cents,bulk.yards,bulk.cents,mixed?.yards,mixed?.bags,mixed?.cents,best,winner];
  });
  return {step,counts,rows};
});
