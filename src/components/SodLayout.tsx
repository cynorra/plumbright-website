import { useState } from "react";
import { sodLayout } from "../lib/calc/sod-layout.js";
import { num } from "../lib/calc/util.js";
import { NumField, safe } from "./calculators/parts";

function CutPlan({plan}:{plan:ReturnType<typeof sodLayout>}) {
  const {length,width,whole,rows,rolls,total,edgeLoss,endLoss,saved}=plan;
  const [selected,select]=useState(1);
  const active=rolls[selected-1];
  const rowHeight=280/length*2;
  return <div className="min-w-0 rounded-lg border p-3">
    <strong className="block">{length} ft runs · {total} rolls</strong>
    <div className="text-sm">{rows.length} rows · {whole} full lengths + {rolls.length} rolls for cuts</div>
    <svg className="my-3 w-full max-h-96" viewBox={`0 0 320 ${rows.length*rowHeight+10}`} role="img"
      aria-label={`${rows.length} rows running ${length} feet. ${edgeLoss} square feet trimmed from the side.`}>
      {rows.map((row,i)=><g key={i} transform={`translate(0 ${5+i*rowHeight})`}>
        <text x="28" y={rowHeight*0.6} fontSize={Math.min(12,rowHeight*.75)} fill="currentColor" textAnchor="end">{i+1}</text>
        {row.pieces.map(p=><rect key={p.x} x={34+p.x*280/length} y={0} width={p.length*280/length}
          height={row.width*rowHeight/2} stroke="white" strokeWidth=".7"
          fill={p.roll===selected?"#b4470a":p.roll?"#23795c":"#abd9be"}/>)}
        {row.width<2 && <rect x="34" y={rowHeight*row.width/2} width="280" height={rowHeight*(1-row.width/2)} fill="#999" opacity=".45"/>}
      </g>)}
    </svg>
    <div className="text-sm">Trimmed from last row: {edgeLoss} ft²<br/>Unused roll ends: {endLoss} ft²<br/>Rolls saved by sharing cuts: {saved}</div>
    {active && <>
      <label className="block mt-3 text-sm font-bold">Trace a cut roll
        <select className="block w-full rounded border bg-background p-2" value={selected} onChange={e=>select(Number(e.target.value))}>
          {rolls.map(r=><option key={r.id} value={r.id}>Roll C{r.id}</option>)}
        </select>
      </label>
      <div aria-live="polite" className="text-sm mt-2">
        {active.pieces.map(p=><div key={p.row+"-"+p.x}>Row {p.row}, {p.x===0?"start":"end"} · {p.length} ft</div>)}
        <div>Left on C{active.id}: {active.left} ft</div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold">All cuts by roll</summary>
        {rolls.map(r=><div key={r.id} className="border-b py-1">
          <strong>C{r.id}</strong> {r.pieces.map(p=>`${p.length} ft → row ${p.row} ${p.x===0?"start":"end"}`).join(", ")}
        </div>)}
      </details>
    </>}
  </div>;
}

export default function SodLayout(){
  const [sides,setSides]=useState(["15","32"]);
  const [a,b]=sides.map(num);
  const {result,error}=safe(()=>[sodLayout(a,b),sodLayout(b,a)]);
  return <section className="my-8 rounded-xl border p-4" id="sod-layout">
    <h2>Which way should the 5 ft rolls run?</h2>
    <p>A 15 × 32 ft lawn and a 16 × 30 ft lawn both cover 480 ft². The first uses fewer rolls along the short side. The second favors the long side. Try either shape or enter your own dimensions in half-foot steps.</p>
    <div className="grid grid-cols-2 gap-3">
      {sides.map((s,i)=><NumField key={i} label={i?"Side B":"Side A"} id={"sod-side-"+i} unit="ft" value={s}
        onChange={v=>setSides(sides.map((x,j)=>j===i?v:x))}/>)}
    </div>
    <div className="my-3 flex gap-4 flex-wrap print:hidden">
      {[[15,32],[16,30],[25,100],[50,50]].map(pair=><button type="button" key={pair.join()} className="text-brand underline"
        onClick={()=>setSides(pair.map(String))}>{pair.join(" × ")} ft</button>)}
    </div>
    <details className="my-3">
      <summary className="cursor-pointer font-semibold">Try all nine 480 ft² rectangles</summary>
      <p className="text-sm">Each side is 5–100 ft in half-foot steps. Select a row to see the cuts.</p>
      <div className="table-wrap"><table>
        <thead><tr><th>Shape (ft)</th><th>Short runs</th><th>Long runs</th></tr></thead>
        <tbody>{shapes.map(({x,y,short,long})=><tr key={x}>
          <td><button type="button" className="text-brand underline" onClick={()=>setSides([String(x),String(y)])}>{x} × {y}</button></td>
          <td>{short}</td><td>{long}</td>
        </tr>)}</tbody>
      </table></div>
    </details>
    {error && <p role="alert">{error}</p>}
    {result && <>
      <p aria-live="polite" id="sod-summary">{a*b} ft² · {Math.ceil(a*b*1.05/10-1e-9)} rolls with a 5% allowance by area. {result[0].total===result[1].total
        ? "Both layouts use the same number of rolls."
        : `Running along the ${result[0].total<result[1].total?a:b} ft side saves ${Math.abs(result[0].total-result[1].total)} ${Math.abs(result[0].total-result[1].total)===1?"roll":"rolls"}.`}</p>
      <p className="text-sm">Read rows from left to right. Pale green marks whole lengths, dark green marks cuts and orange shows the selected roll. Gray is discarded width. The diagrams use separate scales.</p>
      <div className="grid gap-3 sm:grid-cols-2 items-start">
        {result.map((plan,i)=><CutPlan key={a+"-"+b+"-"+i} plan={plan}/>)}
      </div>
      <p className="text-sm">Counts include modeled cuts only. Alternate rows start with half a roll. We place the longest cuts first into the first roll with room. A partial last row is trimmed to width and the side strip is discarded. No minimum piece length, obstacles, damage or reserve is included. Check short pieces with the installer.</p>
    </>}
  </section>;
}

const shapes = Array.from({length:34},(_,i)=>5+i/2)
  .filter(x=>Number.isInteger(960/x))
  .map(x=>({x,y:480/x,short:sodLayout(x,480/x).total,long:sodLayout(480/x,x).total}));
