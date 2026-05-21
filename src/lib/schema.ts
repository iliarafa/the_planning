import { z } from "zod";

export const ModelKeyZ = z.enum(["claude", "grok", "gemini"]);

const ModelScoresZ = z.object({
  claude: z.number().int().min(0).max(100),
  grok: z.number().int().min(0).max(100),
  gemini: z.number().int().min(0).max(100),
});

const PerModelZ = z.object({
  model: ModelKeyZ,
  /** Short source/architecture label shown in the response header badge. */
  sourceBadge: z.string(),
  /** Exactly three quick-stat cells for the response header row. */
  stats: z.array(z.object({ label: z.string(), value: z.string() })).length(3),
  /** One-paragraph analytical verdict for this model's response. */
  verdict: z.string(),
});

const DimensionZ = z.object({
  name: z.string(),
  scores: ModelScoresZ,
});

const CompareRowZ = z.object({
  dimension: z.string(),
  claude: z.string(),
  grok: z.string(),
  gemini: z.string(),
});

const TraitColZ = z.object({
  model: ModelKeyZ,
  traits: z.array(z.object({ name: z.string(), value: z.string() })).min(1),
});

export const JudgeResultZ = z.object({
  /** One-sentence subtitle under the benchmark title. */
  subtitle: z.string(),
  /** 1–3 framing cards explaining what the benchmark tests. */
  contextCards: z
    .array(z.object({ heading: z.string(), body: z.string() }))
    .min(1)
    .max(3),
  perModel: z.array(PerModelZ).length(3),
  /** Five scoring dimensions chosen to fit the tested aspect. */
  dimensions: z.array(DimensionZ).length(5),
  comparisonRows: z.array(CompareRowZ).min(3),
  traitGrid: z.array(TraitColZ).length(3).optional(),
  /** One or more paragraphs for the "Overall Finding" card. */
  overallFinding: z.array(z.string()).min(1),
});

export type JudgeResult = z.infer<typeof JudgeResultZ>;

export const ModelResponseZ = z.object({
  text: z.string(),
  ok: z.boolean(),
  error: z.string().optional(),
  modelId: z.string().optional(),
});

export type ModelResponse = z.infer<typeof ModelResponseZ>;

export const RunRecordZ = z.object({
  id: z.string(),
  index: z.number().int(),
  createdAt: z.string(),
  aspect: z.string(),
  title: z.string(),
  category: z.string(),
  generatorModel: ModelKeyZ,
  prompt: z.string(),
  responses: z.record(ModelKeyZ, ModelResponseZ),
  judge: JudgeResultZ,
});

export type RunRecord = z.infer<typeof RunRecordZ>;

/** Output of the prompt generator step. */
export const GeneratedPromptZ = z.object({
  title: z.string(),
  category: z.string(),
  prompt: z.string(),
});

export type GeneratedPrompt = z.infer<typeof GeneratedPromptZ>;
