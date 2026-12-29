import { mulchStudy } from "../../lib/mulch-study.js";

export function GET(){
  const header="area_sqft,step_yd3,bag_count,bags_cents,bulk_yd3,bulk_cents,mixed_yd3,mixed_bags,mixed_cents,best_cents,winner";
  const rows=mulchStudy.flatMap(s=>s.rows.map(r=>r.join(",")));
  return new Response([header,...rows,""].join("\n"),{headers:{"Content-Type":"text/csv; charset=utf-8"}});
}
