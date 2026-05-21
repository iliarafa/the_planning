import { readRuns } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const runs = await readRuns();
  // Lightweight summary for the UI; full records are large.
  const summary = runs.map((r) => ({
    index: r.index,
    title: r.title,
    category: r.category,
    aspect: r.aspect,
    generatorModel: r.generatorModel,
    createdAt: r.createdAt,
  }));
  return Response.json({ count: runs.length, runs: summary });
}
