import { ChevronRight } from "lucide-react"
import { Link } from "react-router"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { StaggerItem } from "@/components/shared/misc"
import { PIPELINE_STAGES, STAGE_LABEL } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Job, Stage } from "@/types"

// Same colours as the StageBadge dots, so stages look the same everywhere.
const STAGE_BAR: Record<Stage, string> = {
  applied: "bg-muted-foreground/60",
  screening: "bg-chart-5",
  interview: "bg-warning",
  offer: "bg-ai",
  hired: "bg-primary",
  rejected: "bg-destructive",
}

interface Row {
  job: Job
  counts: Record<Stage, number>
  total: number
}

export function PipelineByJob({ rows }: { rows: Row[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Pipeline by job</CardTitle>
        <CardDescription>Open roles and where their candidates are</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Legend">
          {PIPELINE_STAGES.map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", STAGE_BAR[s])} aria-hidden />
              {STAGE_LABEL[s]}
            </li>
          ))}
        </ul>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-1 md:grid-cols-2">
          {rows.map(({ job, counts, total }, i) => (
            <li key={job.id}>
              <StaggerItem index={i}>
                <Link
                  to={`/jobs/${job.id}`}
                  className="group flex flex-col gap-2 rounded-lg p-2 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{job.title}</span>
                    <span className="truncate text-xs text-muted-foreground">{job.department}</span>
                    <span className="tabular ml-auto shrink-0 text-xs text-muted-foreground">{total}</span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </div>
                  <div
                    className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
                    role="img"
                    aria-label={PIPELINE_STAGES.map((s) => `${STAGE_LABEL[s]} ${counts[s]}`).join(", ")}
                  >
                    {PIPELINE_STAGES.filter((s) => counts[s] > 0).map((s) => (
                      <Tooltip key={s}>
                        <TooltipTrigger asChild>
                          <span className={cn("h-full", STAGE_BAR[s])} style={{ flexGrow: counts[s] }} />
                        </TooltipTrigger>
                        <TooltipContent>
                          {STAGE_LABEL[s]}: <span className="tabular">{counts[s]}</span>
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                </Link>
              </StaggerItem>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
