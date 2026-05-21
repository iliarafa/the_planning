import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { getProvider } from "./providers";
import type { ModelKey } from "./providers/types";
import { JUDGE_SYSTEM, judgeUser } from "./prompts/judge";
import { JudgeResultZ, type JudgeResult, type ModelResponse } from "./schema";

/** JSON Schema for the judge result, inlined and stripped of $schema for tool use. */
export function jsonSchemaFor(schema: z.ZodTypeAny): Record<string, unknown> {
  const js = zodToJsonSchema(schema, { $refStrategy: "none" }) as Record<string, unknown>;
  delete js.$schema;
  return js;
}

const JUDGE_JSON_SCHEMA = jsonSchemaFor(JudgeResultZ);

export class JudgeParseError extends Error {
  raw: string;
  constructor(message: string, raw: string) {
    super(message);
    this.name = "JudgeParseError";
    this.raw = raw;
  }
}

/** Pull a JSON object out of model text that may be fenced or prose-wrapped. */
export function extractJson(text: string): string {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const first = t.indexOf("{");
  const last = t.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) t = t.slice(first, last + 1);
  return t;
}

export function parseJsonResult<T>(
  text: string,
  schema: z.ZodType<T>,
): { ok: true; data: T } | { ok: false; error: string } {
  let obj: unknown;
  try {
    obj = JSON.parse(extractJson(text));
  } catch (e) {
    return { ok: false, error: `JSON parse failed: ${(e as Error).message}` };
  }
  const res = schema.safeParse(obj);
  if (!res.success) {
    return { ok: false, error: res.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  return { ok: true, data: res.data };
}

function judgeModel(): ModelKey {
  const v = (process.env.JUDGE_MODEL || "claude").toLowerCase();
  return v === "grok" || v === "gemini" ? v : "claude";
}

export async function runJudge(
  aspect: string,
  prompt: string,
  responses: Record<ModelKey, ModelResponse>,
): Promise<JudgeResult> {
  const provider = getProvider(judgeModel());

  const first = await provider.generate(judgeUser(aspect, prompt, responses), {
    system: JUDGE_SYSTEM,
    json: true,
    jsonSchema: JUDGE_JSON_SCHEMA,
    maxTokens: 8000,
  });
  const parsed = parseJsonResult(first.text, JudgeResultZ);
  if (parsed.ok) return parsed.data;

  // One repair retry, echoing the validation error back to the judge.
  const second = await provider.generate(
    judgeUser(aspect, prompt, responses, parsed.error),
    { system: JUDGE_SYSTEM, json: true, jsonSchema: JUDGE_JSON_SCHEMA, maxTokens: 8000 },
  );
  const retried = parseJsonResult(second.text, JudgeResultZ);
  if (retried.ok) return retried.data;

  throw new JudgeParseError(
    `Judge output failed validation after retry: ${retried.error}`,
    second.text,
  );
}
