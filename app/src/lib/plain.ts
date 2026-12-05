/**
 * Plain-English readings of the statistics shown across the dashboard.
 *
 * Display only: every function turns a value the pipeline already stored
 * into words, and nothing here feeds back into detection or scoring. Kept
 * free of `@/` runtime imports so `node --test` can run it directly.
 *
 * Wording rule: a p-value is never presented as "the chance this is real" —
 * that reading is statistically wrong. Bands describe how unlikely luck is.
 */

export type Confidence = { label: string; level: 0 | 1 | 2 | 3 };

export function confidenceBand(p: number | null | undefined): Confidence | null {
  if (p === null || p === undefined || Number.isNaN(p)) return null;
  if (p < 0.001) return { label: "Very unlikely to be a fluke", level: 3 };
  if (p < 0.01) return { label: "Unlikely to be a fluke", level: 2 };
  if (p < 0.05) return { label: "Probably real", level: 1 };
  return { label: "Could still be noise", level: 0 };
}

export function persistenceText(weeks: number | null | undefined): string {
  if (!weeks || weeks <= 1) return "New this week";
  return `Flagged ${weeks} weeks running`;
}

/** 2 decimals below 1 (0.06 matters), 1 decimal above. */
export function fmtRate(x: number): string {
  return x < 1 ? x.toFixed(2) : x.toFixed(1);
}

export type RateChange = {
  text: string;
  multiple: string | null;
  direction: "up" | "down" | "flat";
};

// below this a per-90 rate is effectively zero and a ratio is meaningless
const NEAR_ZERO = 0.05;

export function rateChange(
  baseline: number | null | undefined,
  recent: number | null | undefined,
): RateChange | null {
  if (baseline === null || baseline === undefined) return null;
  if (recent === null || recent === undefined) return null;
  if (baseline < NEAR_ZERO && recent > baseline) {
    return {
      text: `up from almost none to ${fmtRate(recent)} per game`,
      multiple: null,
      direction: "up",
    };
  }
  const text = `${fmtRate(baseline)} → ${fmtRate(recent)} per game`;
  if (baseline <= 0) return { text, multiple: null, direction: "flat" };
  const ratio = recent / baseline;
  if (Math.abs(ratio - 1) < 0.1) return { text, multiple: null, direction: "flat" };
  if (ratio >= 1) return { text, multiple: `${ratio.toFixed(1)}×`, direction: "up" };
  return {
    text,
    multiple: `${Math.round((1 - ratio) * 100)}% less`,
    direction: "down",
  };
}

const METRIC_PLAIN: Record<string, string> = {
  goals: "Goals",
  shots: "Shots",
  key_passes: "Chances created",
  xg: "Expected goals (xG)",
  xa: "Expected assists (xA)",
  xg_chain: "Involvement in attacks",
  xg_buildup: "Involvement in build-up",
  minutes: "Minutes",
};

export function plainMetric(key: string): string {
  const base = key.replace(/_p90$/, "");
  return METRIC_PLAIN[base] ?? base.replaceAll("_", " ");
}

/** Short metric name for tight spaces: "Expected goals (xG)" -> "Expected goals". */
function shortMetric(key: string): string {
  return plainMetric(key).replace(/ \((xG|xA)\)$/, "");
}

export function DETECTOR_PLAIN(raw: string): string {
  if (raw.startsWith("bayesian:")) {
    return `Rate change · ${shortMetric(raw.slice("bayesian:".length))}`;
  }
  const named: Record<string, string> = {
    overperf_vs_xg: "Scoring above chances",
    "changepoint+mahalanobis": "Style shift",
    workload_35d: "Heavy minutes",
  };
  return named[raw] ?? raw;
}

export type TermKey =
  | "xg"
  | "per90"
  | "severity"
  | "fluke"
  | "chancesCreated"
  | "attackInvolvement"
  | "buildupInvolvement"
  | "goalsAboveExpected"
  | "goalsPerXg"
  | "credibleInterval"
  | "kl"
  | "pValue"
  | "fdr"
  | "mahalanobis"
  | "naiveZ"
  | "persistence"
  | "qualifying"
  | "styleChange";

export const GLOSSARY: Record<
  TermKey,
  { term: string; definition: string; href?: string }
> = {
  xg: {
    term: "Expected goals (xG)",
    definition:
      "How good a player's chances were. 0.5 xG means a chance that's scored about half the time.",
    href: "/methodology",
  },
  per90: {
    term: "Per 90 minutes",
    definition:
      "Numbers scaled to a full match, so a sub and a starter can be compared fairly.",
  },
  severity: {
    term: "Severity (0–100)",
    definition:
      "How big and how convincing the change is. 60+ is shown on the board by default.",
    href: "/methodology",
  },
  fluke: {
    term: "How sure are we?",
    definition:
      "How unlikely it is that a normal player would show a change this big by pure luck, after correcting for checking hundreds of players at once.",
    href: "/methodology",
  },
  chancesCreated: {
    term: "Chances created",
    definition: "Passes that led directly to a shot (key passes).",
  },
  attackInvolvement: {
    term: "Involvement in attacks",
    definition:
      "Share of the attacking moves ending in a shot that the player touched (xGChain).",
  },
  buildupInvolvement: {
    term: "Involvement in build-up",
    definition:
      "Same as above, but excluding the final pass and the shot (xGBuildup).",
  },
  goalsAboveExpected: {
    term: "Goals above expected",
    definition:
      "Goals minus xG. Positive means finishing better than the chances suggest.",
  },
  goalsPerXg: {
    term: "Goals per expected goal",
    definition:
      "Goals divided by xG. 2.0 means scoring twice what the chances usually give.",
  },
  credibleInterval: {
    term: "90% range",
    definition:
      "The range the player's true rate most likely sits in, given the matches so far.",
    href: "/methodology",
  },
  kl: {
    term: "Gap size (KL)",
    definition:
      "How far apart \"usual\" and \"recent\" are, as one number. Bigger is a clearer change.",
    href: "/methodology",
  },
  pValue: {
    term: "p-value",
    definition:
      "Chance of seeing a change at least this big if nothing had really changed. Smaller is stronger.",
  },
  fdr: {
    term: "Adjusted p (FDR)",
    definition:
      "The p-value after correcting for testing every player every week, so lucky streaks don't slip through.",
    href: "/methodology",
  },
  mahalanobis: {
    term: "Profile distance",
    definition:
      "How far the player's recent mix of actions is from his usual mix.",
    href: "/methodology",
  },
  naiveZ: {
    term: "Simple z-score",
    definition:
      "What a basic \"how unusual are his goals\" check says, kept for comparison.",
    href: "/methodology",
  },
  persistence: {
    term: "Weeks flagged",
    definition: "How many weekly checks in a row have flagged this player.",
  },
  qualifying: {
    term: "Qualifying matches",
    definition: "Appearances of 30+ minutes; shorter cameos are ignored.",
  },
  styleChange: {
    term: "Style changed",
    definition:
      "The point where the player's pattern of play shifted and stayed shifted.",
    href: "/methodology",
  },
};
