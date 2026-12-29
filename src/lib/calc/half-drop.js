// Exact eighth-inch ticks. A and B refer to the top CUT mark, including trim.
export function halfDropPlan({strips=8, length=118, repeat=26, roll=396, offset=0}={}) {
  if (!Number.isInteger(strips) || strips<1 || strips>40)
    throw new RangeError("Enter 1 to 40 whole strips.");
  if (![length,repeat,roll,offset].every(n=>Number.isInteger(n*4) && n<=10000 && n>=0) ||
      !length || !repeat || !roll || offset>=repeat)
    throw new RangeError("Use positive lengths in quarter-inch steps. The first A mark must be zero or more and less than one repeat.");
  if (length>roll || roll>8*length) throw new RangeError("Use a roll between one and eight strip lengths long.");
  const needA=Math.ceil(strips/2), needB=strips-needA;
  const options=[];
  // For any given sequence the earliest usable start dominates later starts.
  function enumerate(cuts,a,b,end,changes) {
    for (const phase of ["A","B"]) {
      const nextA=a+Number(phase==="A"), nextB=b+Number(phase==="B");
      if (nextA>needA || nextB>needB) continue;
      const period=repeat*8;
      const first=(offset*8+(phase==="B"?period/2:0))%period;
      const start=first+Math.max(0,Math.ceil((end-first)/period))*period;
      const stop=start+length*8;
      if(stop>roll*8) continue;
      const sequence=[...cuts,{phase,start:start/8,end:stop/8}];
      const switches=changes+Number(cuts.length>0 && cuts.at(-1).phase!==phase);
      options.push({cuts:sequence,a:nextA,b:nextB,changes:switches});
      enumerate(sequence,nextA,nextB,stop,switches);
    }
  }
  enumerate([],0,0,0,0);
  options.sort((x,y)=>y.cuts.length-x.cuts.length || x.changes-y.changes);
  function solve(inOrder) {
    const memo=new Map();
    function visit(a,b) {
      if(!a && !b) return {rolls:[],changes:0};
      const key=a*100+b;
      if(memo.has(key))return memo.get(key);
      let best=null;
      for(const option of options) {
        if(option.a>a || option.b>b) continue;
        if(inOrder && (option.changes!==option.cuts.length-1 ||
            option.cuts[0].phase!==((strips-a-b)%2?"B":"A"))) continue;
        const tail=visit(a-option.a,b-option.b);
        if(!tail)continue;
        const changes=option.changes+tail.changes;
        if(!best || tail.rolls.length+1<best.rolls.length ||
          (tail.rolls.length+1===best.rolls.length && changes<best.changes))
          best={rolls:[option.cuts,...tail.rolls],changes};
      }
      memo.set(key,best);
      return best;
    }
    const plan=visit(needA,needB);
    if(!plan) throw new RangeError("A required pattern start leaves too little paper for a full strip.");
    const next={A:1,B:2};
    return plan.rolls.map(row=>row.map(cut=>{
      const position=next[cut.phase];
      next[cut.phase]+=2;
      return {...cut,position};
    }));
  }
  return {wallOrder:solve(true),freeOrder:solve(false)};
}
