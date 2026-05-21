// Maps a 1-based benchmark index onto the three accent "themes" baked into the
// reference CSS (.bI/.bII/.bIII, .nI/.nII/.nIII, .hc1/.hc2/.hc3). Cycling through
// them lets generated sections reuse all the reference accent styling unchanged.

const THEME_ROMAN = ["I", "II", "III"] as const;

export interface Theme {
  /** 1 | 2 | 3 — the home-card class suffix (.hc1/.hc2/.hc3). */
  num: 1 | 2 | 3;
  /** "I" | "II" | "III" — section class suffix (.bI) and nav class suffix (.nI). */
  roman: (typeof THEME_ROMAN)[number];
  sectionClass: string; // e.g. "bI"
  navClass: string; // e.g. "nI"
  cardClass: string; // e.g. "hc1"
}

export function themeFor(index: number): Theme {
  const i = ((index - 1) % 3 + 3) % 3; // 0|1|2, safe for any int
  const roman = THEME_ROMAN[i];
  const num = (i + 1) as 1 | 2 | 3;
  return {
    num,
    roman,
    sectionClass: `b${roman}`,
    navClass: `n${roman}`,
    cardClass: `hc${num}`,
  };
}

const ROMAN_TABLE: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

/** DOM id/token for a benchmark (letter-prefixed so ids are valid CSS selectors). */
export function tokenFor(index: number): string {
  return `b${index}`;
}

/** Full roman numeral for display labels ("Benchmark IV"). */
export function romanize(n: number): string {
  if (n <= 0) return String(n);
  let out = "";
  let rem = n;
  for (const [value, sym] of ROMAN_TABLE) {
    while (rem >= value) {
      out += sym;
      rem -= value;
    }
  }
  return out;
}
