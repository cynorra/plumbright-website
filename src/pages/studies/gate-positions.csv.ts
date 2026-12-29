import { studies } from "../../lib/gate-study.js";

export function GET() {
  const header = "fence_ft,left_run_in,right_run_in,left_bays,right_bays,posts,extra_posts";
  const data = studies.flatMap(s => s.rows.map(row => row.join(",")));
  return new Response([header,...data,""].join("\n"), {
    headers: {"Content-Type":"text/csv; charset=utf-8"},
  });
}
