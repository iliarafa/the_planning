import Anthropic from "@anthropic-ai/sdk";
import type { GenerateOpts, GenerateResult, Provider } from "./types";

const MODEL = process.env.CLAUDE_MODEL_ID || "claude-opus-4-7";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }
  if (!client) client = new Anthropic();
  return client;
}

const JSON_TOOL_NAME = "emit_result";

function systemParam(system?: string) {
  if (!system) return undefined;
  // cache_control lets the (stable) system prompt cache across runs.
  return [{ type: "text" as const, text: system, cache_control: { type: "ephemeral" as const } }];
}

export const anthropic: Provider = {
  key: "claude",
  displayName: "Claude",
  async generate(prompt: string, opts: GenerateOpts = {}): Promise<GenerateResult> {
    const c = getClient();
    const max_tokens = opts.maxTokens ?? 8000;
    const system = systemParam(opts.system);

    if (opts.json) {
      const input_schema = (opts.jsonSchema ?? {
        type: "object",
        additionalProperties: true,
      }) as { type: "object"; [k: string]: unknown };
      const msg = await c.messages.create({
        model: MODEL,
        max_tokens,
        ...(system ? { system } : {}),
        tools: [
          {
            name: JSON_TOOL_NAME,
            description: "Return the structured result as a JSON object matching the schema.",
            input_schema,
          },
        ],
        tool_choice: { type: "tool", name: JSON_TOOL_NAME },
        messages: [{ role: "user", content: prompt }],
      });
      const block = msg.content.find((b) => b.type === "tool_use");
      const text =
        block && block.type === "tool_use" ? JSON.stringify(block.input) : "";
      return { text, modelId: MODEL, raw: msg };
    }

    // Stream to stay under SDK HTTP timeouts on larger outputs.
    const stream = c.messages.stream({
      model: MODEL,
      max_tokens,
      ...(system ? { system } : {}),
      messages: [{ role: "user", content: prompt }],
    });
    const msg = await stream.finalMessage();
    const text = msg.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { text: string }).text)
      .join("\n")
      .trim();
    return { text, modelId: MODEL, raw: msg };
  },
};
