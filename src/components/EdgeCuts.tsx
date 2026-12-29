import { useState } from "react";
import { edgeCuts } from "../lib/calc/edge-cuts.js";
import { num } from "../lib/calc/util.js";
import { NumField, safe } from "./calculators/parts";

export default function EdgeCuts(){
  const [eave,setEave]=useState("480");
  const [rake,setRake]=useState("168");
  const [separate,setSeparate]=useState(false);
  const [fixed,lock]=useState(true);
  function position(x:number){
    setEave(String(x));
    setRake(String((1632-2*x)/4));
  }
  const {result,error}=safe(()=>edgeCuts(num(eave),num(rake),separate));
  return <section id="edge-cuts" className="my-6 rounded-xl border p-4">
    <h2>Six runs, one pile of stock</h2>
    <p>Move two inches to each eave and take one inch from each rake. Total edge stays at 136 ft. Watch the four rake ends as the slider passes 462 inches.</p>
    <div className="flex flex-wrap gap-3 mb-3">
      {[432,460,462,480].map(x=><button key={x} type="button" className="text-brand underline" onClick={()=>{lock(true);position(x);}}>{x} in eaves</button>)}
    </div>
    {fixed ? <label className="block text-sm">Each eave {eave} in · Each rake {rake} in
      <input className="block w-full my-3" type="range" min="360" max="528" step="2" value={eave} onChange={e=>position(Number(e.target.value))}/>
    </label> : <div className="grid grid-cols-2 gap-3">
      <NumField id="edge-eave" label="Each of 2 eaves" unit="in" value={eave} onChange={setEave}/>
      <NumField id="edge-rake" label="Each of 4 rakes" unit="in" value={rake} onChange={setRake}/>
    </div>}
    <button type="button" className="underline text-brand" onClick={()=>{if(!fixed)position(480);lock(!fixed);}}>
      {fixed?"Enter my own measurements":"Return to the 136 ft comparison"}
    </button>
    <label className="flex gap-2 items-start my-3">
      <input className="mt-1" type="checkbox" checked={separate} onChange={e=>setSeparate(e.target.checked)}/>
      Keep eave and rake profiles separate
    </label>
    {error && <p role="alert">{error}</p>}
    {result && <>
      <div aria-live="polite" id="edge-order">
        <strong>{result.stock} stock lengths before reserve</strong>
        <div>{result.full} uncut + {result.bins.length} for end pieces. Starting each run fresh takes {result.independent}.</div>
      </div>
      <p className="text-sm">Each bar is one 120 in length. E = eave, R = rake. Gray space is unused stock. Measurements are in inches.</p>
      {result.bins.map((bin,i)=><div key={i} className="my-3">
        <div className="flex rounded overflow-hidden bg-gray-300 h-6" aria-hidden="true">
          {bin.cuts.map(c=><span key={c.id} className={`text-center border-r border-white text-white text-sm ${c.type==="E"?"bg-teal-800":"bg-indigo-700"}`}
            style={{width:c.size/120*100+"%"}}>{c.size>=20?c.id:""}</span>)}
        </div>
        <div className="text-sm">{bin.cuts.map(c=>c.id+" "+c.size).join(" + ")} · {120-bin.used} in left</div>
      </div>)}
    </>}
    <p className="text-sm">This model uses 3 in overlaps and full lengths first. It assumes zero cutting loss and no extra material for corners. Check end details and minimum usable lengths against your product before ordering.</p>
  </section>;
}
