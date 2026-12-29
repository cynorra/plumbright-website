import { useState } from "react";
import { halfDropPlan } from "../lib/calc/half-drop.js";
import { num } from "../lib/calc/util.js";
import { NumField, safe } from "./calculators/parts";

const defaults=["8","118","26","396","0"];
const labels=["Strips needed","Cut length incl. trim","Pattern repeat","Roll length","First A mark"];

export default function HalfDrop(){
  const [fields,set]=useState(defaults);
  const [strips,length,repeat,roll,offset]=fields.map(num);
  const {result,error}=safe(()=>halfDropPlan({strips,length,repeat,roll,offset}));
  return <section id="half-drop-plan" className="my-6 rounded-xl border p-4">
    <h2>Cut out of order, hang in order</h2>
    <p>On a half-drop wall the tops alternate A, B, A, B. Try cutting the odd and even strips separately. The numbers on each roll show where each strip goes on the wall.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {labels.map((label,i)=><NumField key={label} label={label} id={"hd-"+i} unit={i?"in":"pcs"}
        value={fields[i]} onChange={v=>set(fields.map((s,j)=>j===i?v:s))}/>)}
    </div>
    <p className="text-sm">Measure from the start of the paper to the first usable A cut, including the top trim in your layout. Assume every roll starts at the same point in the design. Use the actual cut length before rounding to a repeat.</p>
    <div className="flex flex-wrap gap-4 print:hidden">
      {[0,5,6,13].map(inches=><button className="underline text-brand" key={inches} type="button"
        onClick={()=>set([...defaults.slice(0,4),String(inches)])}>Example at {inches} in</button>)}
    </div>
    {error && <p role="alert">{error}</p>}
    {result && <>
      <p aria-live="polite" id="hd-count"><strong>Wall order: {result.wallOrder.length} · Reordered: {result.freeOrder.length}</strong> (rolls before spares)</p>
      <p className="text-sm">Each bar is one roll. Gray gaps are unused paper. Labels give the wall position and the start and end marks in inches from the beginning of that roll.</p>
      <div id="hd-cuts">
        {result.freeOrder.map((row,i)=><div className="my-4" key={i}>
          <strong>Roll {i+1} · {row.map(c=>c.phase).join(" ")}</strong>
          <div className="relative h-7 rounded bg-gray-200 overflow-hidden" aria-hidden="true">
            {row.map(c=><span key={c.position} className={"absolute h-full text-sm text-center text-white border-r border-white "+(c.phase==="A"?"bg-teal-800":"bg-indigo-700")}
              style={{left:c.start*100/roll+"%",width:length*100/roll+"%"}}>{c.position}</span>)}
          </div>
          <div className="text-sm mt-1">{row.map(c=>"#"+c.position+" at "+c.start+"–"+c.end).join(" · ")}</div>
        </div>)}
      </div>
      <details>
        <summary className="cursor-pointer font-semibold">Compare cuts made in wall order</summary>
        {result.wallOrder.map((row,i)=><p key={i}>Roll {i+1} · {row.map(c=>c.phase+" #"+c.position+" at "+c.start+"–"+c.end).join(" · ")}</p>)}
      </details>
    </>}
    <p className="text-sm">For one continuous sequence, with B exactly half a repeat from A. No defects, openings or extra alignment losses. Verify the marks on each physical roll before relying on a saving.</p>
  </section>;
}
