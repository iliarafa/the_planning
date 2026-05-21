import type { RunRecord } from "../schema";
import { renderOverview } from "./overview";
import { renderSection } from "./sections";
import { REPORT_CSS, REPORT_FONTS_LINK, buildScript } from "./template";

const FOOTER = `<footer>The Planning · LLM Benchmark Series · Generated report</footer>`;

/** Pure: accumulated run records → a single self-contained HTML document. */
export function buildReport(runs: RunRecord[]): string {
  const ordered = [...runs].sort((a, b) => a.index - b.index);
  const sections = ordered.map(renderSection).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>The Planning — LLM Benchmark Series</title>
${REPORT_FONTS_LINK}
<style>${REPORT_CSS}</style>
</head>
<body>
${renderOverview(ordered)}
${sections}
${FOOTER}
<script>
${buildScript(ordered)}
</script>
</body>
</html>`;
}
