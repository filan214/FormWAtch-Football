import Link from "next/link";

import { Term } from "@/components/term";
import { TypeBadge } from "@/components/type-badge";
import type { FeedRow } from "@/db/queries";
import { severityTier } from "@/lib/anomaly";
import type { AnomalyType } from "@/types/insight";

// lower bound of each tier, mirrors severityTier()
const SCALE = [0, 40, 60, 80] as const;

/** At-a-glance summary of the rows already on the board. */
export function ThisWeekStrip({ rows }: { rows: FeedRow[] }) {
  if (rows.length === 0) return null;

  const counts = new Map<AnomalyType, number>();
  for (const r of rows) counts.set(r.anomalyType, (counts.get(r.anomalyType) ?? 0) + 1);
  // rows arrive sorted by severity desc
  const top = rows[0]!;
  const topTier = severityTier(top.severity);

  return (
    <section
      aria-label="This week at a glance"
      className="rise mt-6 grid gap-2 sm:grid-cols-3"
    >
      <div className="rounded-sm border border-border bg-card px-4 py-3">
        <p className="microlabel">On the board</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {[...counts.entries()].map(([type, n]) => (
            <li key={type} className="flex items-center gap-1.5">
              <TypeBadge type={type} size="sm" />
              <span className="tnum font-mono text-sm">×{n}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href={`/anomaly/${top.id}`}
        className="group rounded-sm border border-border bg-card px-4 py-3 transition-colors hover:bg-accent"
      >
        <p className="microlabel">Biggest mover</p>
        <p className="mt-1 truncate font-display text-xl font-semibold uppercase tracking-wide group-hover:text-primary">
          {top.playerName}
        </p>
        <p className="microlabel mt-0.5" style={{ color: topTier.color }}>
          {top.severity} · {topTier.name}
        </p>
      </Link>

      <div className="rounded-sm border border-border bg-card px-4 py-3">
        <p className="microlabel">
          <Term k="severity">How to read the score</Term>
        </p>
        <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full">
          {SCALE.map((from, i) => {
            const to = SCALE[i + 1] ?? 100;
            return (
              <span
                key={from}
                style={{
                  width: `${to - from}%`,
                  backgroundColor: severityTier(from).color,
                }}
              />
            );
          })}
        </div>
        <div className="microlabel mt-1.5 flex justify-between text-[0.625rem]">
          <span>0 watch</span>
          <span>40 notable</span>
          <span>60 big</span>
          <span>80 huge</span>
        </div>
      </div>
    </section>
  );
}
