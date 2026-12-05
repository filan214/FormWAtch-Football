import { Term } from "@/components/term";
import { TYPE_META, severityTier } from "@/lib/anomaly";
import { fmt, fmtP } from "@/lib/format";
import {
  confidenceBand,
  persistenceText,
  plainMetric,
  rateChange,
} from "@/lib/plain";
import type { AnomalyEvidence } from "@/types/evidence";
import type { AnomalyType } from "@/types/insight";

/** The anomaly in one sentence plus up to three plain facts. */
export function PlainSummary({
  type,
  severity,
  evidence,
  fdrP,
}: {
  type: AnomalyType;
  severity: number;
  evidence: AnomalyEvidence | null;
  fdrP: number | null;
}) {
  const meta = TYPE_META[type];
  const tier = severityTier(severity);
  const confidence = confidenceBand(fdrP);

  const primary = evidence?.primary_metric ?? null;
  const m = primary ? evidence?.metrics?.[primary] : undefined;
  const change = rateChange(m?.baseline_rate, m?.recent_rate);

  const workload =
    evidence?.family === "WORKLOAD" && evidence.congestion_minutes != null
      ? `${fmt(evidence.congestion_minutes, 0)} min in 35 days vs usual ${fmt(evidence.baseline_congestion, 0)}`
      : null;

  const pill =
    "rounded-sm border border-border bg-background/40 px-2.5 py-1 text-xs";

  return (
    <section
      className="rise mt-6 rounded-sm border bg-card px-5 py-4"
      style={{ borderColor: `${meta.color}59` }}
    >
      <p className="microlabel" style={{ color: meta.color }}>
        In plain words
      </p>
      <p className="mt-1.5 text-base leading-relaxed text-foreground/90">
        <span className="font-semibold" style={{ color: tier.color }}>
          {tier.name}:
        </span>{" "}
        {meta.blurb}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {confidence ? (
          <span className={pill}>
            <Term k="fluke" extra={`adjusted p = ${fmtP(fdrP)}`}>
              {confidence.label}
            </Term>
          </span>
        ) : null}
        <span className={pill}>
          {persistenceText(evidence?.persistence_weeks)}
        </span>
        {change && primary ? (
          <span className={pill}>
            {plainMetric(primary)}: {change.text}
            {change.multiple ? (
              <strong className="ml-1 font-semibold" style={{ color: meta.color }}>
                {change.multiple}
              </strong>
            ) : null}
          </span>
        ) : workload ? (
          <span className={pill}>{workload}</span>
        ) : null}
      </div>
    </section>
  );
}
