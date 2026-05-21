import { buildReport } from "@/lib/report/build";
import { runBenchmark } from "@/lib/orchestrator";
import { ModelKeyZ } from "@/lib/schema";
import { appendRun, readRuns, writeReportArtifact } from "@/lib/store";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 300; // generator already ran; this is 3 fan-out + 1 judge

const BodyZ = z.object({
  generatorModel: ModelKeyZ,
  aspect: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  prompt: z.string().min(1),
});

export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = BodyZ.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "generatorModel, aspect, title, category, prompt are all required" },
      { status: 400 },
    );
  }

  try {
    const run = await runBenchmark(parsed.data);
    const record = await appendRun(run);
    await writeReportArtifact(buildReport(await readRuns()));
    return Response.json(record);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
