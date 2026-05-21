import { readFileSync } from "node:fs";
import { join } from "node:path";

// Keys this app owns. For these, the value in .env.local should win even if an
// (often empty) variable of the same name is already exported in the shell —
// e.g. ANTHROPIC_API_KEY is commonly set in environments that run Claude tools,
// and @next/env / dotenv refuse to override an already-defined variable.
const OWNED_KEYS = [
  "ANTHROPIC_API_KEY",
  "XAI_API_KEY",
  "GEMINI_API_KEY",
  "CLAUDE_MODEL_ID",
  "XAI_MODEL_ID",
  "GEMINI_MODEL_ID",
  "JUDGE_MODEL",
];

let loaded = false;

/** Parse .env.local once and let its non-empty values override ambient env for OWNED_KEYS. */
export function loadEnvLocal(): void {
  if (loaded) return;
  loaded = true;
  try {
    const raw = readFileSync(join(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!m) continue;
      const key = m[1];
      if (!OWNED_KEYS.includes(key)) continue;
      const value = m[2].replace(/^["']|["']$/g, "");
      if (value) process.env[key] = value; // file wins for our keys
    }
  } catch {
    /* no .env.local — rely on ambient environment */
  }
}
