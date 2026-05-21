import { marked } from "marked";

// Render markdown to HTML that uses the report's classes. Raw HTML blocks are
// dropped (renderer.html), and a final pass strips scripts / inline handlers as
// defense in depth, since the source text comes from an LLM.
marked.use({ gfm: true, breaks: false, renderer: { html: () => "" } });

function mapTags(html: string): string {
  return (
    html
      // all headings collapse to the report's <h4> style
      .replace(/<(\/?)h[1-6][^>]*>/gi, "<$1h4>")
      // markdown tables -> report data-table style
      .replace(/<table>/gi, '<table class="dtable">')
      // fenced code -> monospace block that preserves whitespace
      .replace(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, '<pre class="mblock">$1</pre>')
  );
}

function stripDangerous(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/ on[a-z]+="[^"]*"/gi, "")
    .replace(/ on[a-z]+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

export function markdownToReportHtml(md: string): string {
  if (!md || !md.trim()) return "<p><em>No response.</em></p>";
  const raw = marked.parse(md, { async: false }) as string;
  return stripDangerous(mapTags(raw));
}
