import { plainMetric } from "@/lib/plain";
import type { AnomalyType } from "@/types/insight";

/** Visual identity per anomaly type: substitution-board color coding. */
export const TYPE_META: Record<
  AnomalyType,
  { label: string; short: string; color: string; blurb: string }
> = {
  BREAKOUT: {
    label: "Breakout",
    short: "BRK",
    color: "#a3e635",
    blurb: "Doing much more than usual — shooting and creating more, and not just for one game.",
  },
  FINISHING_SLUMP: {
    label: "Finishing slump",
    short: "FIN",
    color: "#fbbf24",
    blurb: "Still getting good chances, but they've stopped going in. Usually bounces back.",
  },
  FORM_COLLAPSE: {
    label: "Form collapse",
    short: "CLP",
    color: "#f87171",
    blurb: "Getting fewer chances and scoring less — a real dip, not bad luck.",
  },
  OVERPERFORMANCE_RISK: {
    label: "Overperformance risk",
    short: "OVR",
    color: "#fb923c",
    blurb: "Scoring far more than his chances suggest. That rarely lasts.",
  },
  ROLE_CHANGE: {
    label: "Role change",
    short: "ROL",
    color: "#7dd3fc",
    blurb: "Playing a different role — involved in different parts of the game than before.",
  },
  WORKLOAD_SPIKE: {
    label: "Workload spike",
    short: "WRK",
    color: "#c4b5fd",
    blurb: "Playing far more minutes than usual lately — a fatigue and injury watch.",
  },
};

/** Plain metric name; per-90 keys keep a "/90" suffix for table headers. */
export function metricLabel(metric: string): string {
  const name = plainMetric(metric);
  return metric.endsWith("_p90") ? `${name} /90` : name;
}

export function severityTier(severity: number): {
  name: string;
  color: string;
} {
  if (severity >= 80) return { name: "Huge change", color: "#f87171" };
  if (severity >= 60) return { name: "Big change", color: "#c6f33f" };
  if (severity >= 40) return { name: "Notable change", color: "#fbbf24" };
  return { name: "Worth watching", color: "#8fa297" };
}
