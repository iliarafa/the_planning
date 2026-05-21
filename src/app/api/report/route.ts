import { buildReport } from "@/lib/report/build";
import { FIXTURE_RUNS } from "@/lib/report/fixture";
import { readRuns } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const runs = url.searchParams.get("fixture") ? FIXTURE_RUNS : await readRuns();
  const html = buildReport(runs);

  const headers: Record<string, string> = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
  };
  if (url.searchParams.get("download")) {
    headers["content-disposition"] = 'attachment; filename="index.html"';
  }
  return new Response(html, { headers });
}
