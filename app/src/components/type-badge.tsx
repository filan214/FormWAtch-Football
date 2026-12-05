import {
  Activity,
  Flame,
  type LucideIcon,
  Shuffle,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { TYPE_META } from "@/lib/anomaly";
import type { AnomalyType } from "@/types/insight";
import { cn } from "@/lib/utils";

const TYPE_ICON: Record<AnomalyType, LucideIcon> = {
  BREAKOUT: TrendingUp,
  FORM_COLLAPSE: TrendingDown,
  FINISHING_SLUMP: Target,
  OVERPERFORMANCE_RISK: Flame,
  WORKLOAD_SPIKE: Activity,
  ROLE_CHANGE: Shuffle,
};

export function TypeBadge({
  type,
  size = "md",
}: {
  type: AnomalyType;
  size?: "sm" | "md";
}) {
  const meta = TYPE_META[type];
  const Icon = TYPE_ICON[type];
  return (
    <span
      className={cn(
        "microlabel inline-flex w-fit items-center gap-1.5 rounded-sm border px-2",
        size === "sm" ? "py-0.5 text-[0.625rem]" : "py-1",
      )}
      style={{
        color: meta.color,
        borderColor: `${meta.color}59`,
        backgroundColor: `${meta.color}14`,
      }}
    >
      <Icon aria-hidden className="size-3 shrink-0" strokeWidth={2.25} />
      {meta.label}
    </span>
  );
}
