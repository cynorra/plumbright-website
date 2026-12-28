import { useState } from "react";
import { tools, estimate } from "../lib/calc/project.js";
import { num } from "../lib/calc/util.js";
import { NumField, safe } from "./calculators/parts";

export default function Estimate({kind}:{kind:keyof typeof tools}) {
  const [title,labels,defaults,method] = tools[kind] as [string,string,number[],string];
  const initial = defaults.map(String);
  const [fields,set] = useState(initial);
  const values = fields.map(num);
  const {result,error} = safe(()=>estimate(kind,values));
  const [a,b,c,d] = values;
  return <section className="my-6 rounded-xl border bg-card p-5">
    <h2 className="font-bold text-xl">{title}</h2>
    <p className="text-sm">{method} Replace sample values with your specifications.</p>
    <div className="grid gap-4 sm:grid-cols-2 my-4">
      {labels.split("|").map((label,i)=><NumField key={label} label={label} id={kind+i} value={fields[i]} onChange={v=>set(fields.map((x,j)=>i===j?v:x))}/>)}
    </div>
    {result && kind==="cuts" && (Math.max(a,b)/Math.min(c,d)>150 ?
      <p>Grid hidden at this scale. Counts below use the exact dimensions.</p> :
      <div className="grid grid-cols-2 gap-3">
      {[[c,d],[d,c]].map(([w,h],i)=><svg key={i} viewBox={"0 0 "+a+" "+b} className="w-full h-32" role="img" aria-label={i?"Rotated grid":"Original grid"}>
        <pattern id={"pieces"+i} width={w} height={h} patternUnits="userSpaceOnUse">
          <rect width={w} height={h} fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth={Math.max(a,b)/300}/>
        </pattern>
        <rect width={a} height={b} fill={"url(#pieces"+i+")"}/>
      </svg>)}
    </div>)}
    <div aria-live="polite" className="my-3">{error || result?.map(([label,value])=><div key={label} className="flex justify-between gap-2 border-b py-2">{label}<strong>{Number(value).toLocaleString("en-US",{maximumFractionDigits:label.toString().includes("$")?2:4})}</strong></div>)}</div>
    <button type="button" className="text-brand underline" onClick={()=>set(initial)}>Reset example</button>
  </section>;
}
