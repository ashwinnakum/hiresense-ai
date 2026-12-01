import { Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { JobStatus, ScoreBand, Stage } from "@/types"
import { BAND_COLOR, JOB_STATUS_LABEL, STAGE_LABEL } from "@/lib/constants"
import { BAND_LABEL } from "@/lib/ai/matchScore"
import { cn } from "@/lib/utils"

const STAGE_STYLE: Record<Stage, string> = {
  applied: "bg-muted text-foreground",
  screening: "bg-chart-5/12 text-foreground",
  interview: "bg-warning/12 text-foreground",
  offer: "bg-ai/12 text-foreground",
  hired: "bg-primary/14 text-primary-text",
  rejected: "bg-destructive/10 text-destructive",
}

const STAGE_DOT: Record<Stage, string> = {
  applied: "bg-muted-foreground",
  screening: "bg-chart-5",
  interview: "bg-warning",
  offer: "bg-ai",
  hired: "bg-primary",
  rejected: "bg-destructive",
}

/** Stage pill with a coloured dot (colour + text, never colour alone). */
export function StageBadge({ stage, className }: { stage: Stage; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("gap-1.5 border-0 font-medium", STAGE_STYLE[stage], className)}>
      <span className={cn("size-1.5 rounded-full", STAGE_DOT[stage])} aria-hidden />
      {STAGE_LABEL[stage]}
    </Badge>
  )
}

export function ScoreBadge({ band, className }: { band: ScoreBand; className?: string }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", className)}>
      <span className="size-1.5 rounded-full" style={{ background: BAND_COLOR[band] }} aria-hidden />
      {BAND_LABEL[band]}
    </Badge>
  )
}

const JOB_STATUS_STYLE: Record<JobStatus, string> = {
  open: "bg-primary/14 text-primary-text",
  paused: "bg-warning/12 text-foreground",
  closed: "bg-muted text-muted-foreground",
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <Badge variant="secondary" className={cn("border-0 font-medium", JOB_STATUS_STYLE[status])}>
      {JOB_STATUS_LABEL[status]}
    </Badge>
  )
}

/** Skill chip: matched skills are filled teal, missing ones are dashed. */
export function SkillChip({
  skill,
  state = "neutral",
}: {
  skill: string
  state?: "matched" | "missing" | "neutral"
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-normal",
        state === "matched" && "border-primary/30 bg-primary/10 text-primary-text",
        state === "missing" && "border-dashed text-muted-foreground"
      )}
    >
      {skill}
    </Badge>
  )
}

/** The rose "AI" tag. Rose is reserved for AI features across the app. */
export function AiBadge({ label = "AI", className }: { label?: string; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("gap-1 border-0 bg-ai-soft font-medium text-ai", className)}>
      <Sparkles data-icon="inline-start" />
      {label}
    </Badge>
  )
}
