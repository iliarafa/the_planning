// Smoke-test each provider's generate(). Run: npm run smoke
// Loads .env.local manually so it works outside the Next.js runtime.
import { readFileSync } from "node:fs";
import { join } from "node:path";

function loadEnv() {
  try {
    const raw = readFileSync(join(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    console.warn("No .env.local found — relying on existing environment.");
  }
}
loadEnv();

async function main() {
  const { ALL_MODELS, getProvider } = await import("../src/lib/providers/index");
  for (const key of ALL_MODELS) {
    const p = getProvider(key);
    process.stdout.write(`\n[${p.displayName}] `);
    try {
      const t0 = Date.now();
      const r = await p.generate("Reply with exactly one short sentence about Mars.");
      console.log(`ok (${r.modelId}, ${Date.now() - t0}ms)`);
      console.log(`  > ${r.text.slice(0, 120)}`);
    } catch (e) {
      console.log(`FAILED: ${(e as Error).message}`);
    }
  }
  // Quick JSON-mode check on the judge default (claude).
  try {
    const judge = (process.env.JUDGE_MODEL || "claude") as "claude" | "grok" | "gemini";
    const p = getProvider(judge);
    const r = await p.generate('Return JSON: {"ok": true, "n": 3}.', { json: true });
    console.log(`\n[JSON via ${p.displayName}] ${r.text.slice(0, 120)}`);
  } catch (e) {
    console.log(`\n[JSON] FAILED: ${(e as Error).message}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
