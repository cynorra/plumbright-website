import { equalEdges } from "../../lib/calc/edge-cuts.js";

export function GET(){
  const rows=equalEdges().map(({eave,rake,shared,separate})=>[eave,rake,shared,separate].join(","));
  return new Response(["each_eave_in,each_rake_in,shared_stock,separate_stock",...rows,""].join("\n"),{
    headers:{"Content-Type":"text/csv; charset=utf-8"}
  });
}
