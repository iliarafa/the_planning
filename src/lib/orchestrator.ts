import { runJudge } from "./judge";
import { ALL_MODELS, getProvider } from "./providers";
import type { ModelKey } from "./providers/types";
import type { ModelResponse } from "./schema";
import type { NewRun } from "./store";

export interface RunInput {
  aspect: string;
  title: string;
  category: string;
  prompt: string;
  generatorModel: ModelKey;
}

export async function runBenchmark(input: RunInput): Promise<NewRun> {
  // Fan out the prompt to all three models in parallel — including the generator.
  const settled = await Promise.allSettled(
    ALL_MODELS.map((m) => getProvider(m).generate(input.prompt, { maxTokens: 8000 })),
  );

  const responses = {} as Record<ModelKey, ModelResponse>;
  ALL_MODELS.forEach((m, i) => {
    const s = settled[i];
    if (s.status === "fulfilled") {
      responses[m] = { text: s.value.text, ok: true, modelId: s.value.modelId };
    } else {
      const reason = s.reason as Error;
      responses[m] = { text: "", ok: false, error: reason?.message ?? String(s.reason) };
    }
  });

  const judge = await runJudge(input.aspect, input.prompt, responses);

  return {
    createdAt: new Date().toISOString(),
    aspect: input.aspect,
    title: input.title,
    category: input.category,
    generatorModel: input.generatorModel,
    prompt: input.prompt,
    responses,
    judge,
  };
}
