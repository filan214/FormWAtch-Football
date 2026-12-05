import Link from "next/link";

import { PlayerAvatar } from "@/components/player-avatar";
import { Term } from "@/components/term";
import { TypeBadge } from "@/components/type-badge";
import type { FeedRow } from "@/db/queries";
import { TYPE_META, severityTier } from "@/lib/anomaly";
import { fmtP } from "@/lib/format";
import {
  confidenceBand,
  persistenceText,
  plainMetric,
  rateChange,
} from "@/lib/plain";

/**
 * One entry on the anomaly board: severity numeral first, scoreboard style,
 * then the story in plain words. The whole card links through a stretched
 * link so the glossary terms can stay real buttons above it.
 */
export function AnomalyRow({ row, index }: { row: FeedRow; index: number }) {
  const meta = TYPE_META[row.anomalyType];
  const tier = severityTier(row.severity);
  const change = rateChange(row.baselineRate, row.recentRate);
  const confidence = confidenceBand(row.fdrAdjustedP);

  const facts = (
    <>
      <span>{persistenceText(row.persistenceWeeks)}</span>
      {confidence ? (
        <Term
          k="fluke"
          extra={`adjusted p = ${fmtP(row.fdrAdjustedP)}`}
          className="relative z-10"
        >
          {confidence.label}
        </Term>
      ) : null}
    </>
  );

  return (
    <div
      className="rise group relative border-l-2 bg-card transition-colors hover:bg-accent"
      style={{
        borderLeftColor: meta.color,
        animationDelay: `${Math.min(index, 12) * 45}ms`,
      }}
    >
      <div className="flex items-start gap-4 px-4 py-4 sm:items-center sm:gap-6 sm:px-6">
        <div className="w-16 shrink-0 sm:w-20">
          <p
            className="font-display text-5xl font-bold leading-none tnum sm:text-6xl"
            style={{ color: tier.color }}
          >
            {row.severity}
          </p>
          <div className="mt-1.5 h-0.5 w-full bg-border">
            <div
              className="meter-grow h-full"
              style={{ width: `${row.severity}%`, backgroundColor: tier.color }}
            />
          </div>
          <p className="microlabel mt-1 text-[0.625rem] leading-tight">
            {tier.name}
          </p>
        </div>

        <PlayerAvatar
          name={row.playerName}
          color={meta.color}
          className="hidden sm:flex"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <TypeBadge type={row.anomalyType} size="sm" />
            <span className="microlabel">
              {row.team ?? "—"}
              {row.position ? ` · ${row.position}` : ""}
            </span>
          </div>
          <Link
            href={`/anomaly/${row.id}`}
            className="mt-1 block truncate font-display text-2xl font-semibold uppercase tracking-wide outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring sm:text-3xl"
          >
            {row.playerName}
          </Link>
          <p className="mt-0.5 line-clamp-2 text-sm italic text-muted-foreground sm:truncate">
            {row.headline ?? meta.blurb}
          </p>
          {change ? (
            <p
              className="mt-2 inline-flex max-w-full flex-wrap items-baseline gap-x-1.5 rounded-sm border px-2 py-0.5 text-xs"
              style={{
                borderColor: `${meta.color}40`,
                backgroundColor: `${meta.color}0f`,
              }}
            >
              <span className="text-muted-foreground">
                {plainMetric(row.primaryMetric ?? "")}
              </span>
              <span className="tnum font-mono text-foreground/90">
                {change.text}
              </span>
              {change.multiple ? (
                <span
                  className="tnum font-mono font-semibold"
                  style={{ color: meta.color }}
                >
                  {change.multiple}
                </span>
              ) : null}
            </p>
          ) : null}
          <p className="microlabel mt-2 flex flex-wrap gap-x-3 gap-y-1 md:hidden">
            {facts}
          </p>
        </div>

        <div className="microlabel hidden shrink-0 flex-col items-end gap-1 text-right md:flex">
          {facts}
        </div>

        <span
          aria-hidden
          className="shrink-0 self-center font-display text-2xl text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
        >
          →
        </span>
      </div>
    </div>
  );
}
