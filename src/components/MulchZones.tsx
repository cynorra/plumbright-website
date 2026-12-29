import { useState } from "react";
import { zoneOrder } from "../lib/calc/mulch-zones.js";
import { num, fmt } from "../lib/calc/util.js";
import { NumField, safe } from "./calculators/parts";

const names=["A1","A2","B1","B2","C1","C2"];
const modes=[["none","Leave in place"],["bed","Within beds"],["all","Across beds"]] as const;
const sample=["2","2","2","4","4","4"];
const volume=(n:number)=>fmt(n,3)+" ft³";

export default function MulchZones(){
  const [depths,setDepths]=useState(sample);
  const [areas,setAreas]=useState(names.map(()=>"24"));
  const [target,setTarget]=useState("3"),[bag,setBag]=useState("2");
  const [mode,setMode]=useState<"none"|"bed"|"all">("bed");
  const {result,error}=safe(()=>zoneOrder(areas.map((a,i)=>({areaSqFt:num(a),depthIn:num(depths[i])})),num(target),num(bag)));
  const chosen=result?.[mode];
  function reset(paired:boolean){
    setAreas(names.map(()=>"24"));
    setDepths(paired?["2","4","2","4","2","4"]:sample);
    setTarget("3");setBag("2");setMode("bed");
  }
  return <section id="mulch-zones" className="my-6 rounded-xl border p-4">
    <h2>Does the deep patch cancel out the bare one?</h2>
    <p>Divide up to three beds into two zones each. Enter the area each reading represents. Set unused areas to zero.</p>
    <div className="grid grid-cols-2 gap-3">
      <NumField id="mz-target" label="Target depth" unit="in" value={target} onChange={setTarget}/>
      <NumField id="mz-bag" label="Bag volume" unit="ft³" value={bag} onChange={setBag}/>
    </div>
    <div className="my-4 flex flex-wrap gap-3 text-sm print:hidden">
      <button type="button" className="underline text-brand" onClick={()=>reset(false)}>Group deep patches</button>
      <button type="button" className="underline text-brand" onClick={()=>reset(true)}>Pair deep with thin</button>
    </div>
    <div className="grid gap-3 md:grid-cols-3">
      {["A","B","C"].map((letter,j)=><fieldset className="min-w-0 rounded-lg border p-2" key={letter}>
        <legend className="font-semibold">Bed {letter}</legend>
        {[2*j,2*j+1].map(i=><div key={i} className="my-2">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
            <NumField id={"mz-area-"+i} label={names[i]+" area"} unit="ft²" value={areas[i]} onChange={v=>setAreas(areas.map((a,k)=>k===i?v:a))}/>
            <NumField id={"mz-depth-"+i} label={names[i]+" depth"} unit="in" value={depths[i]} onChange={v=>setDepths(depths.map((d,k)=>k===i?v:d))}/>
          </div>
          {result && <div className="mt-2 rounded bg-muted p-1 text-sm">{num(areas[i])===0?"Unused":result.balances[i]===0?"At target":volume(Math.abs(result.balances[i]))+(result.balances[i]>0?" above target":" short")}</div>}
        </div>)}
      </fieldset>)}
    </div>
    {error && <p role="alert">{error}</p>}
    {result && chosen && <>
      <p>Area-weighted depth: <strong>{fmt(result.average,3)} in</strong>. Select a movement rule to see the work list.</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {modes.map(([id,label])=><button key={id} type="button" aria-pressed={id===mode} onClick={()=>setMode(id)}
          className={"rounded-lg border p-2 text-sm "+(id===mode?"bg-teal-800 text-white":"")}>
          {label}<strong className="block">{result[id].bags} {result[id].bags===1?"bag":"bags"}</strong>
        </button>)}
      </div>
      <div id="zone-list" aria-live="polite" className="mt-4">
        <strong>Buy {chosen.bags} {chosen.bags===1?"bag":"bags"} · {volume(chosen.need)} needed</strong>
        <ul>
          {chosen.moves.map(m=><li key={m.from+"-"+m.to}>Move {volume(m.amount)} from {names[m.from]} to {names[m.to]}.</li>)}
          {chosen.fill.map((v,i)=>v>1e-9 && <li key={i}>Add {volume(v)} of new mulch to {names[i]}.</li>)}
        </ul>
      </div>
      <p className="text-sm">Quantities assume compatible mulch with no loss during transfer. Above-target material stays in place unless assigned a move. New bags can be shared across all beds. Round the order once.</p>
    </>}
  </section>;
}
