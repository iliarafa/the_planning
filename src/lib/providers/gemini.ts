import { GoogleGenAI } from "@google/genai";
import type { GenerateOpts, GenerateResult, Provider } from "./types";

const MODEL = process.env.GEMINI_MODEL_ID || "gemini-2.5-pro";

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

export const gemini: Provider = {
  key: "gemini",
  displayName: "Gemini",
  async generate(prompt: string, opts: GenerateOpts = {}): Promise<GenerateResult> {
    const c = getClient();
    const res = await c.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        maxOutputTokens: opts.maxTokens ?? 8000,
        ...(opts.system ? { systemInstruction: opts.system } : {}),
        ...(opts.json ? { responseMimeType: "application/json" } : {}),
      },
    });
    const text = (res.text ?? "").trim();
    return { text, modelId: MODEL, raw: res };
  },
};
