import type { JudgeResult, ModelResponse, RunRecord } from "../schema";
import { MODEL_LABEL, type ModelKey } from "../providers/types";
import { markdownToReportHtml } from "./markdown";
import { romanize, themeFor, tokenFor } from "./colors";

const COLOR_VAR: Record<ModelKey, string> = {
  claude: "--cc",
  gemini: "--cg",
  grok: "--cgr",
};
const BADGE_CLASS: Record<ModelKey, string> = {
  claude: "sbc",
  gemini: "sbg",
  grok: "sbgr",
};
const TAB_ACTIVE: Record<ModelKey, string> = {
  claude: "ac",
  gemini: "ag",
  grok: "agr",
};

/** Model tab order within each benchmark (then a Compare All tab). */
export const TAB_ORDER: ModelKey[] = ["claude", "gemini", "grok"];
/** Order for score bars / comparison table columns. */
const COMPARE_ORDER: ModelKey[] = ["claude", "gemini", "grok"];
/** Trait-grid column order matches the reference .tcol nth-child accent colors. */
const TGRID_ORDER: ModelKey[] = ["gemini", "claude", "grok"];

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function titleWithEm(title: string): string {
  const words = title.trim().split(/\s+/);
  if (words.length === 0) return "";
  const last = words.pop()!;
  const head = words.map(escapeHtml).join(" ");
  return `${head ? head + " " : ""}<em>${escapeHtml(last)}</em>`;
}

function textToParagraphs(text: string): string {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function byModel(judge: JudgeResult) {
  const map = {} as Record<ModelKey, JudgeResult["perModel"][number]>;
  for (const pm of judge.perModel) map[pm.model] = pm;
  return map;
}

function renderResponsePanel(
  token: string,
  model: ModelKey,
  active: boolean,
  pm: JudgeResult["perModel"][number] | undefined,
  resp: ModelResponse | undefined,
): string {
  const cvar = COLOR_VAR[model];
  const stats = (pm?.stats ?? []).slice(0, 3);
  const statCells = stats
    .map(
      (s) =>
        `<div class="scell"><span class="slbl">${escapeHtml(s.label)}</span><span class="sval">${escapeHtml(s.value)}</span></div>`,
    )
    .join("");

  const bodyHtml =
    resp && resp.ok && resp.text.trim()
      ? markdownToReportHtml(resp.text)
      : `<p><em>No response${resp?.error ? ` — ${escapeHtml(resp.error)}` : ""}.</em></p>`;

  const verdict = pm?.verdict
    ? `<div class="verdict" style="border-left-color:var(${cvar});"><span class="vlbl" style="color:var(${cvar})">Analysis</span> ${escapeHtml(pm.verdict)}</div>`
    : "";

  return `<div class="tpanel${active ? " active" : ""}" id="${token}-panel-${model}">
  <div class="rhead">
    <span class="mtitle" style="color:var(${cvar})">${escapeHtml(MODEL_LABEL[model])}</span>
    ${pm?.sourceBadge ? `<span class="sbadge ${BADGE_CLASS[model]}">${escapeHtml(pm.sourceBadge)}</span>` : ""}
  </div>
  ${statCells ? `<div class="srow">${statCells}</div>` : ""}
  <div class="rbody">${bodyHtml}</div>
  ${verdict}
</div>`;
}

function renderComparePanel(token: string, roman: string, judge: JudgeResult): string {
  const bars = judge.dimensions
    .map((d) => {
      const lines = COMPARE_ORDER.map((m) => {
        const score = d.scores[m];
        const cvar = COLOR_VAR[m];
        return `<div class="bline"><span class="bmlbl" style="color:var(${cvar})">${escapeHtml(MODEL_LABEL[m])}</span><div class="btrack"><div class="bfill" data-w="${score}" style="background:var(${cvar})"></div></div><span class="bnum">${score}</span></div>`;
      }).join("");
      return `<div class="drow"><div class="dname">${escapeHtml(d.name)}</div><div class="btrio">${lines}</div></div>`;
    })
    .join("");

  const headCells = COMPARE_ORDER.map((m) => `<th>${escapeHtml(MODEL_LABEL[m])}</th>`).join("");
  const rows = judge.comparisonRows
    .map(
      (r) =>
        `<tr><td>${escapeHtml(r.dimension)}</td>${COMPARE_ORDER.map((m) => `<td>${escapeHtml(r[m])}</td>`).join("")}</tr>`,
    )
    .join("");

  let traitGrid = "";
  if (judge.traitGrid && judge.traitGrid.length === 3) {
    const map = {} as Record<ModelKey, (typeof judge.traitGrid)[number]>;
    for (const c of judge.traitGrid) map[c.model] = c;
    const cols = TGRID_ORDER.map((m) => {
      const col = map[m];
      if (!col) return "";
      const traits = col.traits
        .map(
          (t) =>
            `<div class="ttrait"><div class="tn">${escapeHtml(t.name)}</div><div class="tv">${escapeHtml(t.value)}</div></div>`,
        )
        .join("");
      return `<div class="tcol"><div class="tcolh">${escapeHtml(MODEL_LABEL[m])}</div>${traits}</div>`;
    }).join("");
    traitGrid = `<div class="tgrid">${cols}</div>`;
  }

  const finding = judge.overallFinding
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");

  return `<div class="tpanel" id="${token}-panel-compare">
  <div class="rhead"><span class="mtitle" style="color:var(--gold)">Side-by-Side</span></div>
  <div class="swrap">
    <div class="stitle">Qualitative Scoring — Five Dimensions</div>
    ${bars}
  </div>
  <table class="ttable">
    <thead><tr><th>Dimension</th>${headCells}</tr></thead>
    <tbody>${rows}</tbody>
  </table>
  ${traitGrid}
  <div class="fcard"><h3>Overall Finding — Benchmark ${roman}</h3>${finding}</div>
</div>`;
}

export function renderSection(run: RunRecord): string {
  const token = tokenFor(run.index);
  const roman = romanize(run.index);
  const theme = themeFor(run.index);
  const pm = byModel(run.judge);
  const genLabel = MODEL_LABEL[run.generatorModel];

  const contextCards = run.judge.contextCards
    .map(
      (c) =>
        `<div class="ccard"><h4>${escapeHtml(c.heading)}</h4><p>${escapeHtml(c.body)}</p></div>`,
    )
    .join("");

  const tabButtons =
    TAB_ORDER.map(
      (m, i) =>
        `<button class="tbtn${i === 0 ? " " + TAB_ACTIVE[m] : ""}" id="${token}-btn-${m}" onclick="stab('${token}','${m}')">${escapeHtml(MODEL_LABEL[m])}</button>`,
    ).join("") +
    `<button class="tbtn" id="${token}-btn-compare" onclick="stab('${token}','compare')">Compare All</button>`;

  const panels =
    TAB_ORDER.map((m, i) =>
      renderResponsePanel(token, m, i === 0, pm[m], run.responses[m]),
    ).join("\n") +
    "\n" +
    renderComparePanel(token, roman, run.judge);

  return `<section class="bench-section ${theme.sectionClass}" id="sec-${token}">
  <div class="bench-hero">
    <div class="btag">Benchmark ${roman} · ${escapeHtml(run.category)}</div>
    <h2>${titleWithEm(run.title)}</h2>
    <p>${escapeHtml(run.judge.subtitle)}</p>
  </div>
  <div class="wrap">
    <div class="sl"><span>${roman}. ${escapeHtml(run.aspect)}</span><span>Generated by ${escapeHtml(genLabel)}</span></div>
    <div class="cgrid">${contextCards}</div>
    <div class="pcard">${textToParagraphs(run.prompt)}<div class="pmeta">— Prompt authored by ${escapeHtml(genLabel)} · Deployed against Claude, Gemini, Grok</div></div>
    <div class="sl"><span>The Responses</span><span>Three Models</span></div>
    <div class="tab-nav" id="tabs-${token}">
      ${tabButtons}
    </div>
    ${panels}
  </div>
</section>`;
}
