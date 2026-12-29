import { reading } from "@/lib/calc/util.js";
import { mulchOrders } from "@/lib/calc/mulch-orders.js";
import * as React from "react";
import { bedArea, mulchEstimate } from "@/lib/calc/mulch.js";
import { num, fmt } from "@/lib/calc/util.js";
import { Separator } from "@/components/ui/separator";
import { NumField, BigResult, Breakdown, ErrorNote, useUrlState, ToolActions, safe, SegField, CalcShell } from "./parts";

const DEFAULTS = { shape: "rect", l: "20", w: "10", d: "8", depth: "3", have: "0", bag:"4", yard:"40", fee:"75", step:"0.5", size:"2" };
const dollars = (c:number) => (c/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
function cents(raw:string) {
  if (!/^\d+(\.\d{1,2})?$/.test(raw.trim())) throw new RangeError("Enter prices in dollars with up to two decimal places.");
  return Math.round(num(raw)*100);
}

export default function MulchCalculator({ compact = false }: { compact?: boolean }) {
  const [s, set, reset] = useUrlState(DEFAULTS, !compact);
  const { result, error } = safe(() =>
    mulchEstimate({
      areaSqFt: bedArea({ shape: s.shape, lengthFt: num(s.l), widthFt: num(s.w), diameterFt: num(s.d) }),
      depthIn: num(s.depth),
      existingIn: reading(s.have, "existing depth", 0),
    }),
  );
  const quote = safe(()=>result && !compact ? mulchOrders(result.exactCuFt,{
    bag:cents(s.bag),yard:cents(s.yard),fee:cents(s.fee),step:num(s.step),size:num(s.size),
  }) : null);
  const order=quote.result;
  const field = (key: keyof typeof DEFAULTS, label: string, unit?: string, hint?: string) => (
    <NumField id={`mu-${key}`} label={label} unit={unit} hint={hint} value={s[key]} onChange={(v) => set(key, v)} />
  );
  return (
    <CalcShell
      compact={compact}
      form={
        <>
          <SegField id="mu-shape" label="Bed shape" value={s.shape} onChange={(v) => set("shape", v)} options={[{ value: "rect", label: "Rectangle" }, { value: "circle", label: "Circle (tree ring)" }]} />
          <div className="grid gap-4 sm:grid-cols-3">
            {s.shape === "rect" ? (
              <>
                {field("l", "Length", "ft")}
                {field("w", "Width", "ft")}
              </>
            ) : (
              field("d", "Diameter", "ft")
            )}
            {field("depth", "Depth", "in", "2–4 in for most beds")}
          </div>
          {!compact && <div className="grid gap-4 sm:grid-cols-3">{field("have", "Already there", "in", "For a top-up; 0 for a new bed")}</div>}
          {!compact && <fieldset className="grid gap-3 border-t pt-3">
            <legend className="font-semibold">Compare order prices</legend>
            <p className="text-sm">Replace the sample prices with quotes for the same material. Bags are picked up. Bulk incurs one delivery fee.</p>
            <SegField id="mu-size" label="Bag size (cu ft)" value={s.size} onChange={v=>set("size",v)} options={["1.5","2","3"].map(value=>({value,label:value}))}/>
            <SegField id="mu-step" label="Bulk increment" value={s.step} onChange={v=>set("step",v)} options={[{value:"0.5",label:"½ yd³"},{value:"1",label:"1 yd³"}]}/>
            <div className="grid gap-3 sm:grid-cols-3">
              {field("bag","Per bag","$")}{field("yard","Per yd³","$")}{field("fee","Delivery","$")}
            </div>
            <ErrorNote message={quote.error}/>
          </fieldset>}
          <ErrorNote message={error} />
          {!compact && <ToolActions onReset={reset} />}
        </>
      }
      result={
        <>
          <BigResult label="You need" value={result ? result.cubicYards : null} decimals={2} unit="cubic yards" sub={result ? `${fmt(result.cuFt)} cu ft · ${fmt(order?.bulk.yards ?? result.orderYards)} yd³ if all bulk` : undefined} />
          <Separator />
          <Breakdown
            rows={[
              ["Bed area", result ? `${fmt(result.areaSqFt)} sq ft` : "–"],
              ...((result?.bags ?? [{ size: 1.5 }, { size: 2 }, { size: 3 }]).map((b: { size: number; count?: number }) => [`${b.size} cu ft bags`, b.count != null ? fmt(b.count, 0) : "–"] as [string, string])),
            ]}
          />
          {order && <div id="mulch-order" aria-live="polite" className="my-4 grid gap-2 text-sm">
            <strong>{order.winner==="tie" ? "Lowest price tied" : "Lowest price"} · {dollars(order.best)}</strong>
            {[order.bags,order.bulk,order.mixed].map((o,i)=>o && <div key={i} className="flex justify-between gap-2 border-b pb-2">
              <span>{[o.yards && fmt(o.yards)+" yd³",o.bags && fmt(o.bags)+(o.bags===1?" bag":" bags")].filter(Boolean).join(" + ")}</span>
              <span className={order.best===o.cents?"font-bold text-brand":""}>{dollars(o.cents)}</span>
            </div>)}
            {order.winner==="mixed" && <p>Picking up the bags saves {dollars(Math.min(order.bags.cents,order.bulk.cents)-order.best)} over the cheaper single-source order. Compare that with your extra trip.</p>}
            <p>Assumes no minimum beyond one increment. Excludes tax and pickup costs.</p>
          </div>}
          {!compact && <p className="text-muted-foreground text-xs">Keep mulch at least 6 in away from tree trunks.</p>}
        </>
      }
    />
  );
}
