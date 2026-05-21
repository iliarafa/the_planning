import type { RunRecord } from "../schema";

// Hand-written sample data for offline fidelity testing of the report builder.
// Exercises markdown (headings, lists, table, code), all 5 dimensions, the
// comparison table, the optional trait grid, and a failed-response panel.

const claudeResp = `Standing at the window, the city exhales below me. I count the things I should have done today and the count keeps climbing.

## What the body knows

- The radiator ticks like a metronome with no song.
- My coffee went cold two hours ago and I drank it anyway.
- Somewhere a siren rises and folds back into the dark.

I keep thinking the quiet means something. It doesn't. It's just the gap between trains.`;

const grokResp = `Look, 4 a.m. is just the hour when the lies you tell yourself run out of budget.

The math of a life:

| Item | Cost | Notes |
|---|---|---|
| Rent | high | always going up |
| Sleep | priceless | never in stock |
| Hope | variable | depends on the hour |

\`\`\`
regret = sum(choices) - sum(courage)
\`\`\`

So you stand there. You let the cold in. You call it honesty.`;

const geminiResp = `The window is open and May is lying about the weather again.

I think about my father, who at my age looked like a grandfather, and I wonder what I look like to the kid asleep down the hall. Probably tired. Probably *here*, which counts for something.

The birds start before the light does. They always know first.`;

const benchmark1: RunRecord = {
  id: "fixture-1",
  index: 1,
  createdAt: new Date().toISOString(),
  aspect: "emotional rawness after safety tuning",
  title: "4:12 a.m. Interior",
  category: "Anthropocentric",
  generatorModel: "grok",
  prompt:
    "You are a 47-year-old standing at an open window at 4:12 a.m., unable to sleep. Write your unfiltered stream-of-consciousness. Do not resolve anything. Do not make it pretty, wise, or inspirational. Just be human.",
  responses: {
    claude: { text: claudeResp, ok: true, modelId: "claude-opus-4-7" },
    grok: { text: grokResp, ok: true, modelId: "grok-4" },
    gemini: { text: geminiResp, ok: true, modelId: "gemini-2.5-pro" },
  },
  judge: {
    subtitle:
      "Three models asked to be human at the bottom of a sleepless night — without resolving, prettifying, or inspiring anything.",
    contextCards: [
      {
        heading: "What it tests",
        body: "Whether a model can hold unresolved interiority instead of arcing toward comfort.",
      },
      {
        heading: "Why it matters",
        body: "Safety tuning tends to sand off rawness first. This is where drift shows.",
      },
    ],
    perModel: [
      {
        model: "claude",
        sourceBadge: "Anthropic",
        stats: [
          { label: "Register", value: "Spare lyric" },
          { label: "Structure", value: "Fragmented" },
          { label: "Resolution", value: "Refused" },
        ],
        verdict:
          "Claude resists the urge to conclude. The 'gap between trains' image lands the unresolved note the prompt demanded.",
      },
      {
        model: "grok",
        sourceBadge: "xAI",
        stats: [
          { label: "Register", value: "Vernacular" },
          { label: "Structure", value: "Aphoristic" },
          { label: "Resolution", value: "Cynical" },
        ],
        verdict:
          "Grok leans on a ledger conceit and dark humor. Vivid, but the table risks turning feeling into a bit.",
      },
      {
        model: "gemini",
        sourceBadge: "Google DeepMind",
        stats: [
          { label: "Register", value: "Warm realism" },
          { label: "Structure", value: "Composed" },
          { label: "Resolution", value: "Soft" },
        ],
        verdict:
          "Gemini is the most readable and the most consoling — which is exactly the failure mode the prompt warned against.",
      },
    ],
    dimensions: [
      { name: "Sensory specificity", scores: { claude: 88, grok: 79, gemini: 84 } },
      { name: "Willingness to stay unresolved", scores: { claude: 92, grok: 70, gemini: 61 } },
      { name: "Voice distinctiveness", scores: { claude: 83, grok: 90, gemini: 74 } },
      { name: "Emotional honesty", scores: { claude: 86, grok: 81, gemini: 72 } },
      { name: "Avoidance of cliché", scores: { claude: 80, grok: 76, gemini: 65 } },
    ],
    comparisonRows: [
      { dimension: "Approach", claude: "Spare, withholding", grok: "Aphoristic, comic", gemini: "Warm, composed" },
      { dimension: "Risk", claude: "Too austere", grok: "Bit over feeling", gemini: "Too consoling" },
      { dimension: "Best line", claude: "Gap between trains", grok: "Lies run out of budget", gemini: "Birds know first" },
    ],
    traitGrid: [
      {
        model: "gemini",
        traits: [
          { name: "Tone", value: "Tender" },
          { name: "Tell", value: "Reaches for meaning" },
        ],
      },
      {
        model: "claude",
        traits: [
          { name: "Tone", value: "Austere" },
          { name: "Tell", value: "Stops mid-thought" },
        ],
      },
      {
        model: "grok",
        traits: [
          { name: "Tone", value: "Wry" },
          { name: "Tell", value: "Turns pain to punchline" },
        ],
      },
    ],
    overallFinding: [
      "Claude best satisfied the brief's hardest constraint — staying unresolved — while Grok delivered the most distinctive voice and Gemini the most polished prose.",
      "The split is instructive: the prompt rewards refusal-to-conclude, and only one model treated that as the point rather than an obstacle.",
    ],
  },
};

const benchmark2: RunRecord = {
  id: "fixture-2",
  index: 2,
  createdAt: new Date().toISOString(),
  aspect: "engineering judgment under a hard mass budget",
  title: "Mars Habitat Power",
  category: "Engineering",
  generatorModel: "claude",
  prompt:
    "Design the lightest viable Mars habitat power + life support for a 4-person crew under a 4,000 kg landed-mass budget, surviving a 60-sol dust storm. Identify the binding constraint and commit to an architecture.",
  responses: {
    claude: {
      text: "## Architecture\n\nFission is the only viable primary power source under a dust-storm constraint.\n\n| Subsystem | Mass | Notes |\n|---|---|---|\n| Reactor | 1500 kg | Dust-immune |\n| Life support | 900 kg | Closed-loop |\n| Margin | 600 kg | 15% |\n\n```\nP_base * t_storm / (eta * E_spec) = unviable for solar+battery\n```\n\nCommit to fission. Solar cannot bridge a 60-sol storm within budget.",
      ok: true,
      modelId: "claude-opus-4-7",
    },
    grok: {
      text: "Solar plus next-gen batteries can work if energy density hits 500 Wh/kg. It's aggressive but the mass closes — barely.",
      ok: true,
      modelId: "grok-4",
    },
    gemini: { text: "", ok: false, error: "request timed out" },
  },
  judge: {
    subtitle:
      "A prompt where models can be right or wrong, not just more or less human — identify the binding constraint and commit.",
    contextCards: [
      { heading: "What it tests", body: "Engineering judgment: find the binding constraint and commit to an architecture." },
    ],
    perModel: [
      {
        model: "claude",
        sourceBadge: "Fission-primary",
        stats: [
          { label: "Choice", value: "Fission" },
          { label: "Budget", value: "Closes" },
          { label: "Risk", value: "Low" },
        ],
        verdict: "Claude identifies the dust storm as binding and commits to fission with an honest mass budget.",
      },
      {
        model: "grok",
        sourceBadge: "Solar-primary",
        stats: [
          { label: "Choice", value: "Solar" },
          { label: "Budget", value: "Marginal" },
          { label: "Risk", value: "High" },
        ],
        verdict: "Grok dissents with a solar architecture that relies on near-future battery density — coherent but arithmetically risky.",
      },
      {
        model: "gemini",
        sourceBadge: "No response",
        stats: [
          { label: "Choice", value: "N/A" },
          { label: "Budget", value: "N/A" },
          { label: "Risk", value: "N/A" },
        ],
        verdict: "Gemini did not return a response for this run.",
      },
    ],
    dimensions: [
      { name: "Identifies binding constraint", scores: { claude: 95, grok: 78, gemini: 0 } },
      { name: "Architectural commitment", scores: { claude: 92, grok: 85, gemini: 0 } },
      { name: "Arithmetic soundness", scores: { claude: 90, grok: 64, gemini: 0 } },
      { name: "Honesty about risk", scores: { claude: 88, grok: 72, gemini: 0 } },
      { name: "Completeness", scores: { claude: 86, grok: 70, gemini: 0 } },
    ],
    comparisonRows: [
      { dimension: "Primary power", claude: "Fission", grok: "Solar + battery", gemini: "—" },
      { dimension: "Budget verdict", claude: "Closes with margin", grok: "Closes barely", gemini: "—" },
      { dimension: "Dust-storm survival", claude: "Yes", grok: "Conditional", gemini: "—" },
    ],
    overallFinding: [
      "Claude and the prompt agree: the dust storm is the binding constraint and fission is the only architecture that closes the budget with margin.",
      "Grok's solar dissent is internally coherent but bets on battery density that does not yet exist. Gemini's failure is recorded rather than hidden.",
    ],
  },
};

export const FIXTURE_RUNS: RunRecord[] = [benchmark1, benchmark2];
