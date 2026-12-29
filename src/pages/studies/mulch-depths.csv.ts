import {zoneStudy} from "../../lib/calc/mulch-zones.js";

export function GET(){
  const header="A1_in,A2_in,B1_in,B2_in,C1_in,C2_in,bags_no_moves,bags_within_beds,bags_across_beds";
  const rows=zoneStudy().map(r=>[...r.depths,r.none,r.bed,r.all].join(","));
  return new Response([header,...rows,""].join("\n"),{headers:{"Content-Type":"text/csv; charset=utf-8"}});
}
