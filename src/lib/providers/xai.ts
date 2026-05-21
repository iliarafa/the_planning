import OpenAI from "openai";
import type { GenerateOpts, GenerateResult, Provider } from "./types";

const MODEL = process.env.XAI_MODEL_ID || "grok-4";

let client: OpenAI | null = null;
function getClient(): OpenAI {
  if (!process.env.XAI_API_KEY) {
    throw new Error("XAI_API_KEY is not set");
  }
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.XAI_API_KEY,
      baseURL: "https://api.x.ai/v1",
    });
  }
  return client;
}

export const xai: Provider = {
  key: "grok",
  displayName: "Grok",
  async generate(prompt: string, opts: GenerateOpts = {}): Promise<GenerateResult> {
    const c = getClient();
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
    if (opts.system) messages.push({ role: "system", content: opts.system });
    messages.push({ role: "user", content: prompt });

    const res = await c.chat.completions.create({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 8000,
      messages,
      ...(opts.json ? { response_format: { type: "json_object" as const } } : {}),
    });
    const text = res.choices[0]?.message?.content?.trim() ?? "";
    return { text, modelId: MODEL, raw: res };
  },
};
