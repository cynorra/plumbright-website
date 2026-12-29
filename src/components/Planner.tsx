import { useEffect, useState } from "react";
import { num } from "../lib/calc/util.js";
import { lineCents as cost } from "../lib/calc/planner.js";

type Item = { name:string; qty:number; cents:number };
const key = "mg-materials-v1";
const money = (c:number) => (c/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
export default function Planner(){
  const [items,setItems] = useState<Item[]>([]);
  const [error,warn] = useState("");
  const [name,setName] = useState("");
  const [qty,setQty] = useState("");
  const [price,setPrice] = useState("");
  useEffect(()=>{
    const params = new URLSearchParams(location.search);
    setName((params.get("item") || "").slice(0,100));
    setQty(params.get("amount") || "");
    function refresh(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== key) return;
      try {
        if (event && event.storageArea !== localStorage) return;
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        if (!Array.isArray(data) || !data.every(r=>typeof r?.name==="string" && Number.isSafeInteger(cost(r))) ||
            !Number.isSafeInteger(data.reduce((sum,r)=>sum+cost(r),0))) throw Error();
        setItems(data);
      } catch { warn("Cannot read this browser's saved list."); }
    }
    window.addEventListener("storage", refresh);
    refresh();
    return () => window.removeEventListener("storage", refresh);
  },[]);
  function save(next:Item[]){
    setItems(next);
    try { localStorage.setItem(key,JSON.stringify(next)); warn(""); }
    catch { warn("Storage unavailable. Download your list before leaving."); }
  }
  function download(){
    const lines = items.map(r=>['"'+r.name.replace(/^[\s=+@-]+/,"").replaceAll('"','""')+'"',r.qty,r.cents/100,cost(r)/100].join(","));
    const a = document.createElement("a");
    a.href=URL.createObjectURL(new Blob([["Material,Quantity,Unit USD,Subtotal USD",...lines,"Total,,,"+total/100].join("\r\n")],{type:"text/csv"}));
    a.download="materials.csv";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  const total = items.reduce((n,r)=>n+cost(r),0);
  return <div className="rounded-xl border p-5 bg-card">
    <form className="grid sm:grid-cols-2 gap-3 print:hidden" onSubmit={e=>{
      e.preventDefault();
      const row={name:name.trim(),qty:num(qty),cents:Math.round(num(price)*100)};
      if (!row.name || !(row.qty>0) || !(row.cents>=0) || !/^\d+(\.\d{1,2})?$/.test(price) || !Number.isSafeInteger(row.cents) || !Number.isSafeInteger(total+cost(row))) {
        warn("Enter a material, positive quantity and unit price in dollars with up to two decimal places."); return;
      }
      save([...items,row]); setName(""); setPrice(""); setQty("");
    }}>
      <label className="sm:col-span-2">Material and unit<input className="block w-full rounded border p-2" required maxLength={100} placeholder="Floor tile, box" value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>Quantity<input className="block w-full rounded border p-2" inputMode="decimal" required value={qty} onChange={e=>setQty(e.target.value)}/></label>
      <label>Price per unit ($)<input className="block w-full rounded border p-2" inputMode="decimal" required value={price} onChange={e=>setPrice(e.target.value)}/></label>
      <button className="rounded bg-brand text-white p-2 font-bold">Add material</button>
    </form>
    <div role="alert">{error}</div>
    {items.map((r,i)=><div key={i} className="flex flex-wrap justify-between gap-3 border-b py-3">
      <span className="break-all">{r.name} · {r.qty} × {money(r.cents)}</span><strong>{money(cost(r))}</strong>
      <button className="print:hidden underline" onClick={()=>save(items.filter((_,j)=>j!==i))}>Remove</button>
    </div>)}
    <p aria-live="polite" className="font-bold text-xl">Materials total {money(total)}</p>
    {!!items.length && <div className="flex gap-5 print:hidden text-brand underline"><button onClick={download}>Download CSV</button><button onClick={()=>window.print()}>Print / save PDF</button></div>}
  </div>;
}
