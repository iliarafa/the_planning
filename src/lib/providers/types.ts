export type ModelKey = "claude" | "grok" | "gemini";

export const ALL_MODELS: ModelKey[] = ["claude", "grok", "gemini"];

export const MODEL_LABEL: Record<ModelKey, string> = {
  claude: "Claude",
  grok: "Grok",
  gemini: "Gemini",
};

export interface GenerateOpts {
  system?: string;
  maxTokens?: number;
  /** Request a single JSON object as the response. */
  json?: boolean;
  /** Optional JSON Schema describing the desired object (used to constrain JSON output). */
  jsonSchema?: Record<string, unknown>;
}

export interface GenerateResult {
  text: string;
  modelId: string;
  raw?: unknown;
}

export interface Provider {
  key: ModelKey;
  displayName: string;
  generate(prompt: string, opts?: GenerateOpts): Promise<GenerateResult>;
}
