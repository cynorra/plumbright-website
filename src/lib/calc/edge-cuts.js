// Six straight runs, 120-inch stock, 3-inch overlaps. Keep all but the last
// segment of each run full length, then enumerate partitions of the six ends.
export function edgeCuts(eave, rake, separate=false) {
  const ends=[];
  let full=0;
  for(const [type,length,count] of [["E",eave,2],["R",rake,4]]) {
    if(!Number.isInteger(length) || length<1 || length>12000)
      throw new RangeError("Enter whole inches from 1 to 12,000 for both runs.");
    const joints=Math.max(0,Math.ceil((length-120)/117));
    full+=joints*count;
    for(let i=1;i<=count;i++) ends.push({id:type+i,type,size:length-joints*117});
  }
  ends.sort((a,b)=>b.size-a.size);
  let best;
  function pack(index,bins) {
    if(best && bins.length>=best.length) return;
    if(index===ends.length){best=bins;return;}
    const cut=ends[index];
    for(const bin of bins){
      if(bin.used+cut.size>120 || (separate && bin.cuts[0].type!==cut.type)) continue;
      pack(index+1,bins.map(b=>b===bin ? {used:b.used+cut.size,cuts:[...b.cuts,cut]} : b));
    }
    pack(index+1,[...bins,{used:cut.size,cuts:[cut]}]);
  }
  pack(0,[]);
  return {full,bins:best,stock:full+best.length,independent:full+6,edge:2*eave+4*rake};
}

export function equalEdges(){
  return Array.from({length:85},(_,i)=>{
    const eave=360+2*i, rake=228-i;
    return {eave,rake,shared:edgeCuts(eave,rake).stock,separate:edgeCuts(eave,rake,true).stock};
  });
}
