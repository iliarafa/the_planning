# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"The Planning" is a **Next.js (App Router) web app** that generates LLM benchmarks. Workflow: pick a model (Claude / Grok / Gemini) and type an *aspect* of an LLM to test → that model writes a test prompt → the prompt is sent to all three models → a *judge* model scores and analyzes the three responses → the app appends a new benchmark section to a growing, self-contained interactive HTML report.

The report is styled **pixel-identically to `contest/the_planning_combined.html`**, which began as the hand-authored original and is now the read-only **fidelity reference** (its `<style>` block is extracted verbatim into the app — see Report builder below).

Not a git repository (no `.git`).

## Commands

```bash
npm install                 # install deps
npm run dev                 # Next.js dev server (default http://localhost:3000)
npm run build               # production build
npm run smoke               # tsx scripts/smoke-providers.ts — live-call each provider (needs .env.local)
npm run gen:template        # regenerate src/lib/report/template-assets.ts from the reference HTML
npx tsc --noEmit            # typecheck (there is no test suite)
```

There is no test suite. Verify the report builder visually by opening `/api/report?fixture=1` (renders hand-written sample data from `src/lib/report/fixture.ts` — no API keys needed).

## Environment

Create `.env.local` (gitignored; see `.env.local.example`):

- Required keys: `ANTHROPIC_API_KEY`, `XAI_API_KEY`, `GEMINI_API_KEY`.
- Optional model overrides (defaults in `src/lib/providers/*`): `CLAUDE_MODEL_ID` (default `claude-opus-4-7`), `XAI_MODEL_ID` (default `grok-4`), `GEMINI_MODEL_ID` (default `gemini-2.5-pro`).
- `JUDGE_MODEL` (default `claude`) — which provider judges the responses.

Without keys the app loads and the report builder works, but `/api/generate-prompt` and `/api/run-benchmark` return an error like `ANTHROPIC_API_KEY is not set`.

## Architecture

Four App Router route handlers under `src/app/api/` (all `runtime = "nodejs"`):

- `generate-prompt` — `POST {generatorModel, aspect}` → `{title, category, prompt}`.
- `run-benchmark` — `POST {generatorModel, aspect, title, category, prompt}` → fan out to all 3 providers in parallel, judge, persist, rewrite `data/report.html`, return the `RunRecord`. `maxDuration = 300` (4 model calls, ~1–3 min).
- `runs` — `GET` → summary list of persisted runs.
- `report` — `GET` → the built HTML (`?fixture=1` uses sample data; `?download=1` sends it as `index.html`).

Supporting modules (`src/lib/`):

- `providers/` — one `Provider` interface (`generate(prompt, opts)`), one module per provider behind `getProvider(key)`. Claude via `@anthropic-ai/sdk` (JSON via forced tool-use), Grok via the `openai` SDK pointed at `https://api.x.ai/v1` (JSON via `response_format`), Gemini via `@google/genai` (JSON via `responseMimeType`).
- `schema.ts` — zod schemas (`JudgeResult`, `RunRecord`, `GeneratedPrompt`) — the data contract between judge and report.
- `judge.ts` — `runJudge()` + `parseJsonResult()` (strips fences/slices `{…}`, zod-validates, **one repair retry** echoing the validation error, then throws `JudgeParseError`). A model that fails the fan-out gets `{ok:false}`; its panel renders gracefully.
- `orchestrator.ts` — `runBenchmark()`: `Promise.allSettled` fan-out + judge + assemble the record.
- `store.ts` — filesystem JSON persistence in `data/runs.json` (atomic temp+rename); `data/report.html` is the latest built artifact. Both are gitignored.
- `prompts/` — the generator and judge meta-prompts.

### Report builder (`src/lib/report/`) — the fidelity anchor

A **pure** subtree: `buildReport(RunRecord[]) → HTML string`. No keys, no I/O.

- `template-assets.ts` is **auto-generated** by `scripts/gen-template.mjs` from `contest/the_planning_combined.html` — it holds the verbatim `REPORT_CSS` and Google Fonts link. Do not hand-edit it; if the reference CSS changes, run `npm run gen:template`.
- `template.ts` — re-exports the CSS and builds the nav/tab `<script>` with `SECS`/`NC`/`TABS` injected from the run data (the `show()`/`stab()` bodies + score-bar animation are copied verbatim from the reference).
- `sections.ts` / `overview.ts` / `build.ts` — emit the per-benchmark DOM and the home/overview, faithful to the reference. `markdown.ts` (uses `marked`) renders model responses into the report's classes (tables → `.dtable`, code → `.mblock`) and strips raw HTML/scripts.
- `colors.ts` — benchmarks **cycle the three reference accent themes** (`.bI/.bII/.bIII`, `.nI/.nII/.nIII`, `.hc1/.hc2/.hc3`), so all reference accent CSS is reused unchanged. DOM ids are letter-prefixed via `tokenFor` (e.g. `b1`, `sec-b1`, `b1-panel-claude`) so they are valid CSS selectors.

### Conventions carried over from the reference

- Model colors: Claude rust `#c86030` (`--cc`), Gemini blue `#4a9eff` (`--cg`), Grok green `#9ad070` (`--cgr`) — defined once in `:root`. Use these or the class-based coloring (`.ac/.ag/.agr`, `.sbc/.sbg/.sbgr`, `.dc/.dg/.dgr`); do not invent parallel names like `--c-claude`.
- Score bars animate from a `data-w` (0–100) attribute set on `.bfill` width when the Compare tab activates.

## The `contest/` folder (reference + source material)

- `contest/the_planning_combined.html` — the fidelity reference; its `<style>` feeds `gen:template`. Read-only.
- `contest/README.md`, `contest/handoff.md` — original project write-up and a prior GitHub Pages migration handoff (`git@github.com:iliarafa/the_planning.git`, served as `index.html`). A generated report downloaded via `?download=1` is a drop-in `index.html` for that same Pages deploy.
- `contest/prompt.docx`, `contest/THE_PLANNING.docx`, `contest/third.docx` — original benchmark source material; not a build input.
