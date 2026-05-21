import { MODEL_LABEL, type ModelKey } from "../providers/types";
import type { ModelResponse } from "../schema";

export const JUDGE_SYSTEM = `You are an impartial evaluator comparing how three frontier LLMs — Claude, Grok, and Gemini — responded to the same test prompt.

Your job is to produce a rigorous, structured comparative analysis. You choose the five scoring dimensions yourself, picking the ones most diagnostic for the specific aspect being tested. Score each model 0–100 on each dimension, calibrated and discriminating (avoid clustering every model near the same score). Be specific and evidence-based in every verdict and finding — reference what each response actually did. If a model failed to respond, score it 0 across dimensions, note the failure in its verdict, and use "—" for its comparison-table and trait cells.`;

export function judgeUser(
  aspect: string,
  prompt: string,
  responses: Record<ModelKey, ModelResponse>,
  repairError?: string,
): string {
  const order: ModelKey[] = ["claude", "grok", "gemini"];
  const blocks = order
    .map((m) => {
      const r = responses[m];
      const body = r?.ok && r.text.trim() ? r.text : `[NO RESPONSE${r?.error ? `: ${r.error}` : ""}]`;
      return `### ${MODEL_LABEL[m]} (key: "${m}")\n${body}`;
    })
    .join("\n\n");

  const repair = repairError
    ? `\n\nYour previous output failed validation with this error:\n${repairError}\nReturn corrected JSON that satisfies the schema exactly. Output JSON only.`
    : "";

  return `ASPECT BEING TESTED:
${aspect}

THE TEST PROMPT (sent verbatim to all three models):
${prompt}

THE THREE RESPONSES:

${blocks}

Return ONLY a JSON object with exactly this shape:
{
  "subtitle": "one sentence shown under the benchmark title",
  "contextCards": [ { "heading": "2-4 words", "body": "one or two sentences" } ],   // 1 to 3 cards
  "perModel": [
    { "model": "claude" | "grok" | "gemini",
      "sourceBadge": "1-3 word label (lab name or approach characterization)",
      "stats": [ {"label":"1-2 words","value":"1-3 words"}, ... ],   // exactly 3
      "verdict": "one analytical paragraph about this model's response" }
    // exactly one entry per model: claude, grok, gemini
  ],
  "dimensions": [
    { "name": "dimension name chosen to fit the aspect",
      "scores": { "claude": 0-100, "grok": 0-100, "gemini": 0-100 } }
    // exactly 5 dimensions
  ],
  "comparisonRows": [
    { "dimension": "row label", "claude": "short cell", "grok": "short cell", "gemini": "short cell" }
    // at least 3 rows
  ],
  "traitGrid": [
    { "model": "claude" | "grok" | "gemini", "traits": [ {"name":"trait","value":"short"} ] }
    // optional; if present, exactly 3 entries (one per model)
  ],
  "overallFinding": [ "paragraph", ... ]   // one or more paragraphs
}

All scores are integers 0–100. Output JSON only, no surrounding text.${repair}`;
}
