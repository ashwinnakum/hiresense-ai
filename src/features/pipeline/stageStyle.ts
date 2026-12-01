import type { Stage } from "@/types"

/** Same stage colours as StageBadge, as background classes for bars and dots. */
export const STAGE_FILL: Record<Stage, string> = {
  applied: "bg-muted-foreground",
  screening: "bg-chart-5",
  interview: "bg-warning",
  offer: "bg-ai",
  hired: "bg-primary",
  rejected: "bg-destructive",
}

const DAY = 86_400_000

/** Whole days between an ISO date and `now` (never negative). */
export function daysSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / DAY))
}
