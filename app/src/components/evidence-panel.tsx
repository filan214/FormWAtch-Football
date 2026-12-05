import { StatsDisclosure } from "@/components/stats-disclosure";
import { Term } from "@/components/term";
import { metricLabel } from "@/lib/anomaly";
import { fmt, fmtDate, fmtP, fmtSigned } from "@/lib/format";
import { fmtRate, plainMetric, rateChange } from "@/lib/plain";
import type { AnomalyEvidence } from "@/types/evidence";

/**
 * The detector output, metric by metric. Plain readings first; the exact
 * stored numbers (the page's audit trail) sit behind "Show the stats".
 */
export function EvidencePanel({
  evidence,
  color,
}: {
  evidence: AnomalyEvidence;
  color: string;
}) {
  const metrics = evidence.metrics ?? {};
  const primary = evidence.primary_metric;

  return (
    <div className="space-y-2">
      {Object.entries(metrics).map(([name, m]) => {
        const isPrimary = name === primary;
        const change = rateChange(m.baseline_rate, m.recent_rate);
        return (
          <div
            key={name}
            className="rounded-sm border border-border bg-card px-4 py-3"
            style={isPrimary ? { borderColor: `${color}59` } : undefined}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground/90">
                {plainMetric(name)}
                {isPrimary ? (
                  <span className="microlabel ml-2" style={{ color }}>
                    main signal
                  </span>
                ) : null}
              </p>
              <span
                className="microlabel flex items-center gap-1.5"
                style={m.flagged ? { color } : undefined}
              >
                <span
                  className="inline-block size-1.5 rounded-full"
                  style={{ backgroundColor: m.flagged ? color : "var(--border)" }}
                />
                {m.flagged ? "big change" : "no clear change"}
              </span>
            </div>
            <p className="tnum mt-1 text-xs text-muted-foreground">
              {m.baseline_rate != null && m.recent_rate != null ? (
                <>
                  Usually {fmtRate(m.baseline_rate)} → last 6 games{" "}
                  {fmtRate(m.recent_rate)} per game
                  {change?.multiple ? (
                    <strong className="ml-1.5 font-semibold" style={{ color }}>
                      {change.multiple}
                    </strong>
                  ) : null}
                </>
              ) : (
                "Not enough games to compare"
              )}
            </p>
          </div>
        );
      })}

      {evidence.role_change ? (
        <div className="rounded-sm border border-border bg-card px-4 py-3">
          <p className="text-sm font-medium" style={{ color }}>
            <Term k="styleChange">Style changed</Term> on{" "}
            {fmtDate(evidence.role_change.change_point_date)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Biggest shift: {plainMetric(evidence.role_change.dominant)}
          </p>
        </div>
      ) : null}

      {evidence.family === "WORKLOAD" ? (
        <div className="rounded-sm border border-border bg-card px-4 py-3">
          <p className="text-sm font-medium" style={{ color }}>
            Minutes in the last 35 days
          </p>
          <p className="tnum mt-1 text-xs text-muted-foreground">
            {fmt(evidence.congestion_minutes, 0)} min vs his usual{" "}
            {fmt(evidence.baseline_congestion, 0)} ({fmt(evidence.ratio, 1)}×)
          </p>
        </div>
      ) : null}

      <div className="pt-1">
        <StatsDisclosure>
          <div className="space-y-2">
            {Object.entries(metrics).map(([name, m]) => (
              <div
                key={name}
                className="rounded-sm border border-border bg-card px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="microlabel">{metricLabel(name)}</p>
                  <p className="microlabel">
                    {m.direction === "up" ? "▲" : "▼"} <Term k="kl">kl</Term>{" "}
                    {fmt(m.kl)}
                  </p>
                </div>
                <div className="tnum mt-2 grid grid-cols-2 gap-x-4 font-mono text-xs text-muted-foreground">
                  <div>
                    <p className="text-foreground/80">
                      {fmt(m.baseline_rate)} → {fmt(m.recent_rate)}{" "}
                      <Term k="per90">/90</Term>
                    </p>
                    <p className="mt-0.5">
                      <Term k="credibleInterval">CI</Term>{" "}
                      {fmt(m.baseline_ci[0])}–{fmt(m.baseline_ci[1])} →{" "}
                      {fmt(m.recent_ci[0])}–{fmt(m.recent_ci[1])}
                    </p>
                  </div>
                  <div className="text-right">
                    <p>
                      <Term k="pValue">p</Term> = {fmtP(m.p_value)}
                    </p>
                    <p className="mt-0.5">{m.flagged ? "flagged" : "quiet"}</p>
                  </div>
                </div>
              </div>
            ))}

            {evidence.role_change ? (
              <div className="rounded-sm border border-border bg-card px-4 py-3">
                <p className="microlabel" style={{ color }}>
                  Profile shift · {fmtDate(evidence.role_change.change_point_date)}
                </p>
                <p className="tnum mt-2 font-mono text-xs text-muted-foreground">
                  <Term k="mahalanobis">Mahalanobis d</Term> ={" "}
                  {fmt(evidence.role_change.d)} · biggest mover:{" "}
                  {metricLabel(evidence.role_change.dominant)}
                </p>
                <div className="mt-3 space-y-1.5">
                  {Object.entries(evidence.role_change.diff)
                    .sort(([, a], [, b]) => Math.abs(b ?? 0) - Math.abs(a ?? 0))
                    .map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between gap-3 font-mono text-xs"
                      >
                        <span className="microlabel">{metricLabel(k)}</span>
                        <span
                          className="tnum"
                          style={{ color: (v ?? 0) >= 0 ? color : "#8fa297" }}
                        >
                          {fmtSigned(v)}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            ) : null}

            {evidence.family === "WORKLOAD" ? (
              <div className="rounded-sm border border-border bg-card px-4 py-3">
                <p className="microlabel" style={{ color }}>
                  35-day minutes load
                </p>
                <p className="tnum mt-2 font-mono text-sm text-foreground/85">
                  {fmt(evidence.congestion_minutes, 0)} min vs typical{" "}
                  {fmt(evidence.baseline_congestion, 0)} (
                  {fmt(evidence.ratio, 2)}×)
                </p>
              </div>
            ) : null}

            <div className="rounded-sm border border-border bg-card px-4 py-3">
              <div className="tnum grid grid-cols-2 gap-y-1.5 font-mono text-xs text-muted-foreground">
                <span className="microlabel">
                  <Term k="fdr">FDR-adj p</Term>
                </span>
                <span className="text-right">{fmtP(evidence.fdr_p)}</span>
                <span className="microlabel">
                  <Term k="persistence">Persistence</Term>
                </span>
                <span className="text-right">
                  {evidence.persistence_weeks} wk
                  {evidence.persistence_weeks === 1 ? "" : "s"}
                </span>
                {evidence.qualifying_matches !== undefined ? (
                  <>
                    <span className="microlabel">
                      <Term k="qualifying">Qualifying matches</Term>
                    </span>
                    <span className="text-right">
                      {evidence.qualifying_matches}
                    </span>
                  </>
                ) : null}
                <span className="microlabel">
                  <Term k="naiveZ">Naive z (goals)</Term>
                </span>
                <span className="text-right">
                  {evidence.naive_z_goals === null ||
                  evidence.naive_z_goals === undefined
                    ? "no verdict"
                    : `${fmt(evidence.naive_z_goals, 2)}σ`}
                </span>
              </div>
            </div>
          </div>
        </StatsDisclosure>
      </div>
    </div>
  );
}
