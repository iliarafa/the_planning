import type { RunRecord } from "../schema";
import { themeFor, tokenFor } from "./colors";
import { REPORT_CSS, REPORT_FONTS_LINK } from "./template-assets";

export { REPORT_CSS, REPORT_FONTS_LINK };

/**
 * The nav/tab runtime, with SECS/NC/TABS injected from the run data. The
 * show()/stab() bodies and the score-bar animation are copied verbatim from the
 * reference report so behavior stays identical.
 */
export function buildScript(runs: RunRecord[]): string {
  const tokens = runs.map((r) => tokenFor(r.index));
  const SECS = ["home", ...tokens];
  const NC: Record<string, string> = { home: "nh" };
  const TABS: Record<string, string[]> = {};
  for (const r of runs) {
    const t = tokenFor(r.index);
    NC[t] = themeFor(r.index).navClass;
    TABS[t] = ["claude", "gemini", "grok", "compare"];
  }

  return `const SECS=${JSON.stringify(SECS)};
const NC=${JSON.stringify(NC)};
const CM={gemini:'ag',grok:'agr',claude:'ac',compare:'aco'};
const TABS=${JSON.stringify(TABS)};
function show(n){
  SECS.forEach(s=>{
    document.getElementById('sec-'+s).classList.remove('visible');
    document.getElementById('nb-'+s).className='nav-btn';
  });
  document.getElementById('sec-'+n).classList.add('visible');
  document.getElementById('nb-'+n).classList.add(NC[n]);
  window.scrollTo({top:0,behavior:'smooth'});
}
function stab(bench,model){
  TABS[bench].forEach(m=>{
    const btn=document.getElementById(bench+'-btn-'+m);
    if(btn) btn.className='tbtn';
    const panel=document.getElementById(bench+'-panel-'+m);
    if(panel) panel.classList.remove('active');
  });
  document.getElementById(bench+'-btn-'+model).classList.add(CM[model]);
  document.getElementById(bench+'-panel-'+model).classList.add('active');
  if(model==='compare'){
    setTimeout(()=>{
      document.getElementById('sec-'+bench).querySelectorAll('.bfill').forEach(el=>{
        el.style.width=el.dataset.w+'%';
      });
    },80);
  }
}`;
}
