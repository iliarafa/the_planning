import { jsonSchemaFor, parseJsonResult } from "@/lib/judge";
import { getProvider } from "@/lib/providers";
import { ModelKeyZ } from "@/lib/schema";
import { GENERATOR_SYSTEM, generatorUser } from "@/lib/prompts/generator";
import { GeneratedPromptZ } from "@/lib/schema";
import { z } from "zod";

const PROMPT_JSON_SCHEMA = jsonSchemaFor(GeneratedPromptZ);

export const runtime = "nodejs";
export const maxDuration = 120;

const BodyZ = z.object({
  generatorModel: ModelKeyZ,
  aspect: z.string().min(1),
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
    return Response.json({ error: "generatorModel and aspect are required" }, { status: 400 });
  }
  const { generatorModel, aspect } = parsed.data;

  let provider;
  try {
    provider = getProvider(generatorModel);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }

  try {
    const r1 = await provider.generate(generatorUser(aspect), {
      system: GENERATOR_SYSTEM,
      json: true,
      jsonSchema: PROMPT_JSON_SCHEMA,
      maxTokens: 2000,
    });
    let result = parseJsonResult(r1.text, GeneratedPromptZ);

    if (!result.ok) {
      const r2 = await provider.generate(
        generatorUser(aspect) +
          `\n\nYour previous output was invalid (${result.error}). Return ONLY the JSON object.`,
        { system: GENERATOR_SYSTEM, json: true, jsonSchema: PROMPT_JSON_SCHEMA, maxTokens: 2000 },
      );
      result = parseJsonResult(r2.text, GeneratedPromptZ);
    }

    if (!result.ok) {
      return Response.json(
        { error: `Could not parse generated prompt: ${result.error}` },
        { status: 502 },
      );
    }

    return Response.json({ ...result.data, generatorModel });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
