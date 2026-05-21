import { loadEnvLocal } from "../env";
import { anthropic } from "./anthropic";
import { gemini } from "./gemini";
import type { ModelKey, Provider } from "./types";
import { xai } from "./xai";

export { ALL_MODELS, MODEL_LABEL } from "./types";
export type { GenerateOpts, GenerateResult, ModelKey, Provider } from "./types";

// Ensure .env.local values win over any ambient (possibly empty) shell vars.
loadEnvLocal();

const REGISTRY: Record<ModelKey, Provider> = {
  claude: anthropic,
  grok: xai,
  gemini: gemini,
};

export function getProvider(key: ModelKey): Provider {
  loadEnvLocal();
  const p = REGISTRY[key];
  if (!p) throw new Error(`Unknown model: ${key}`);
  return p;
}
