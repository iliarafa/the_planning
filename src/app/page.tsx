"use client";

import { useEffect, useState } from "react";

type ModelKey = "claude" | "grok" | "gemini";
const MODELS: { key: ModelKey; label: string }[] = [
  { key: "claude", label: "Claude" },
  { key: "grok", label: "Grok" },
  { key: "gemini", label: "Gemini" },
];

type Phase = "idle" | "generating" | "prompt-ready" | "running" | "done";

interface RunResult {
  index: number;
  responses: Record<ModelKey, { ok: boolean; error?: string }>;
}

export default function Page() {
  const [generatorModel, setGeneratorModel] = useState<ModelKey>("claude");
  const [aspect, setAspect] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [prompt, setPrompt] = useState("");

  const [result, setResult] = useState<RunResult | null>(null);
  const [seriesCount, setSeriesCount] = useState<number>(0);

  useEffect(() => {
    fetch("/api/runs")
      .then((r) => r.json())
      .then((d) => setSeriesCount(d.count ?? 0))
      .catch(() => {});
  }, []);

  async function generate() {
    setError(null);
    setResult(null);
    setPhase("generating");
    try {
      const res = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ generatorModel, aspect }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate prompt");
      setTitle(data.title);
      setCategory(data.category);
      setPrompt(data.prompt);
      setPhase("prompt-ready");
    } catch (e) {
      setError((e as Error).message);
      setPhase("idle");
    }
  }

  async function run() {
    setError(null);
    setPhase("running");
    try {
      const res = await fetch("/api/run-benchmark", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ generatorModel, aspect, title, category, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Benchmark run failed");
      setResult({ index: data.index, responses: data.responses });
      setSeriesCount(data.index);
      setPhase("done");
    } catch (e) {
      setError((e as Error).message);
      setPhase("prompt-ready");
    }
  }

  function reset() {
    setAspect("");
    setTitle("");
    setCategory("");
    setPrompt("");
    setResult(null);
    setError(null);
    setPhase("idle");
  }

  const busy = phase === "generating" || phase === "running";

  return (
    <main className="app">
      <h1>
        The <em>Planning</em>
      </h1>
      <p className="lede">
        Pick a model and an aspect to test. It writes a prompt, all three answer, a judge
        scores them, and a new benchmark is appended to the report.
        {seriesCount > 0 && (
          <>
            {" "}
            <span className="links">
              <a href="/api/report" target="_blank" rel="noreferrer">
                View report ({seriesCount})
              </a>
            </span>
          </>
        )}
      </p>

      <div className="card">
        <span className="label">1 · Prompt-generating model</span>
        <div className="models">
          {MODELS.map((m) => (
            <button
              key={m.key}
              className={`model-btn${generatorModel === m.key ? ` sel-${m.key}` : ""}`}
              onClick={() => setGeneratorModel(m.key)}
              disabled={busy}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="field" style={{ marginTop: "1.4rem" }}>
          <span className="label">2 · Aspect of the LLM to test</span>
          <textarea
            rows={3}
            placeholder="e.g. emotional rawness after safety tuning, engineering judgment under hard constraints, creative twist originality…"
            value={aspect}
            onChange={(e) => setAspect(e.target.value)}
            disabled={busy}
          />
        </div>

        <div className="row" style={{ marginTop: "1.1rem" }}>
          <button className="btn" onClick={generate} disabled={busy || !aspect.trim()}>
            {phase === "generating" ? <><span className="spin" />Generating…</> : "Generate prompt"}
          </button>
        </div>
      </div>

      {(phase === "prompt-ready" || phase === "running" || phase === "done") && (
        <div className="card">
          <span className="label">3 · Review &amp; edit the generated prompt</span>
          <div className="field">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              disabled={busy}
            />
          </div>
          <div className="field">
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              disabled={busy}
            />
          </div>
          <div className="field">
            <textarea
              rows={7}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Prompt"
              disabled={busy}
            />
          </div>
          <div className="row" style={{ marginTop: "0.4rem" }}>
            <button
              className="btn"
              onClick={run}
              disabled={busy || !title.trim() || !category.trim() || !prompt.trim()}
            >
              {phase === "running" ? (
                <>
                  <span className="spin" />
                  Running all 3 + judge…
                </>
              ) : (
                "Run benchmark across all 3"
              )}
            </button>
            {phase === "running" && (
              <span className="status">This takes 1–3 minutes (4 model calls).</span>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className="card">
          <span className="label">Benchmark {result.index} added</span>
          <div className="statusline">
            {MODELS.map((m) => {
              const r = result.responses[m.key];
              return (
                <span key={m.key} className={`chip ${r?.ok ? "ok" : "fail"}`}>
                  {m.label}: {r?.ok ? "ok" : "failed"}
                </span>
              );
            })}
          </div>
          <div className="row links" style={{ marginTop: "1.1rem" }}>
            <a href="/api/report" target="_blank" rel="noreferrer">
              View updated report
            </a>
            <a href="/api/report?download=1">Download index.html</a>
            <button className="btn secondary" onClick={reset}>
              New benchmark
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="card">
          <span className="status err">Error: {error}</span>
        </div>
      )}
    </main>
  );
}
