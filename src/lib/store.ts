import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { RunRecordZ, type RunRecord } from "./schema";

const DATA_DIR = join(process.cwd(), "data");
const RUNS_FILE = join(DATA_DIR, "runs.json");

export async function readRuns(): Promise<RunRecord[]> {
  try {
    const raw = await readFile(RUNS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Tolerate partially-malformed history: keep valid records, drop the rest.
    const out: RunRecord[] = [];
    for (const r of parsed) {
      const res = RunRecordZ.safeParse(r);
      if (res.success) out.push(res.data);
    }
    return out.sort((a, b) => a.index - b.index);
  } catch {
    return [];
  }
}

export type NewRun = Omit<RunRecord, "id" | "index">;

export async function appendRun(run: NewRun): Promise<RunRecord> {
  const existing = await readRuns();
  const record: RunRecord = {
    ...run,
    id: randomUUID(),
    index: existing.length + 1,
  };
  RunRecordZ.parse(record);
  const next = [...existing, record];

  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${RUNS_FILE}.${record.id}.tmp`;
  await writeFile(tmp, JSON.stringify(next, null, 2), "utf8");
  await rename(tmp, RUNS_FILE); // atomic on same filesystem
  return record;
}

export async function writeReportArtifact(html: string): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const file = join(DATA_DIR, "report.html");
  const tmp = `${file}.tmp`;
  await writeFile(tmp, html, "utf8");
  await rename(tmp, file);
}
