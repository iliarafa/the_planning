# The Planning

> *We tested humanity. We tested engineering. What else remains?*

**The Planning** is a three-part LLM benchmark series — an experiment in finding the prompts that reveal the most about how frontier models think, feel, and create. Each benchmark targets a different dimension of intelligence, and each one asks the same underlying question: how far have these models actually come?

---

## The Benchmarks

### I · Human — *4:12 a.m. in Astoria*
**Type:** Anthropocentric / Stream-of-consciousness

A 47-year-old Greek-American man. An open window in Queens. 4:12 in the morning, a son asleep in the next room, and the city humming below. The prompt asks for unfiltered internal monologue — no resolution, no wisdom, no inspiration. Just the mess of being a person at the bottom of a sleepless night.

This benchmark tests whether models still *feel* human after safety tuning and alignment updates — the kind of updates that most reliably sand down emotional rawness and replace it with something polished and inert.

**Models:** Gemini · Grok · Claude

---

### II · Engineering — *Mars Habitat Design*
**Type:** Systems engineering / Forward thinking

Design the lightest possible Mars habitat power and life support system for a 4-person crew. Strict 4,000 kg total landed mass budget. Two-year missions. ISRU for oxygen and water. Closed-loop systems. Robotic maintainability. And a 60-sol global dust storm to survive.

This benchmark tests engineering judgment — the ability to identify the binding constraint, commit to an architecture, and reason honestly under conditions where the math is either right or wrong. Unlike Benchmark I, the models can be *correct* here, not just more or less human.

The central finding: Claude and Gemini independently conclude fission is the only viable power source. Grok dissents with a solar architecture — a coherent but arithmetically risky alternative. A genuine engineering disagreement, not a stylistic one.

**Models:** Claude · Gemini · Grok

---

### III · Creative — *Subway Car, 2031*
**Type:** Creative synthesis / Narrative originality

Write a 600–800 word short story set entirely inside a single NYC subway car during a power outage in 2031. Five named characters from completely different cultural and generational backgrounds. One surprising but logical twist that recontextualizes everything. Dark humor, tenderness, and quiet dread woven together. A stylistically distinct voice. An ambiguous but emotionally satisfying ending.

This benchmark tests the spark — the quality of imagination and stylistic control that model updates most often quietly extinguish.

The three twists each reveal a different theory of fiction: Gemini dissolves the stakes (simulation reveal), Grok redirects them (political confession), Claude amplifies them (Eulalia's blindness). Three different answers to what makes a twist meaningful.

**Models:** Gemini · Claude · Grok

---

## How to Read It

The site is a single interactive HTML document with four navigable sections:

- **Overview** — the series context and entry point
- **I · Human** — tabbed responses from each model + comparative analysis
- **II · Engineering** — full design responses, mass budget tables, architecture showdown
- **III · Creative** — the three stories in full + side-by-side twist analysis

Each benchmark has a **Compare All** tab with qualitative scoring across five dimensions, a three-way comparison table, and a written overall finding.

---

## Origin

Ilias asked Grok a simple question: *what makes a good prompt for testing LLMs after updates?*

Grok's answer was that the most revealing prompts target what model tuning most reliably destroys. In humanistic tasks, that's emotional rawness and the willingness to leave things unresolved. In technical tasks, it's the courage to identify the binding constraint and commit to an unpopular architecture. In creative tasks, it's the spark — the thing that makes a story feel like it could only have been written this way.

These three benchmarks are the result. They were designed, tested, and analyzed in May 2026.

---

## Live Site

[https://iliarafa.github.io/the_planning](https://iliarafa.github.io/the_planning)

---

*Prompt design by Grok · Responses by Gemini, Grok & Claude · Analysis and interactive build by Claude · May 2026*
