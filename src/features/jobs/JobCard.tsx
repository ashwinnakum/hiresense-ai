import { Link, useNavigate } from "react-router"
import { Briefcase, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { JobStatusBadge, SkillChip } from "@/components/shared/badges"
import { JOB_STATUS_LABEL, JOB_TYPE_LABEL, STAGES, STAGE_LABEL } from "@/lib/constants"
import { formatSalaryRange, pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Job, JobStatus, Stage } from "@/types"
import { STAGE_FILL } from "@/features/pipeline/stageStyle"

export interface JobStats {
  total: number
  byStage: Record<Stage, number>
  avgMatch: number | null
}

interface JobCardProps {
  job: Job
  stats: JobStats
  onStatusChange: (job: Job, status: JobStatus) => void
  onDelete: (job: Job) => void
}

export function JobCard({ job, stats, onStatusChange, onDelete }: JobCardProps) {
  const navigate = useNavigate()
  const extra = job.requiredSkills.length - 3

  return (
    <Card className="relative h-full gap-4 transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-md has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50">
      <CardHeader>
        <CardTitle className="font-heading text-base leading-snug">
          {/* Stretched link: the whole card opens the pipeline, the menu stays clickable. */}
          <Link
            to={`/jobs/${job.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
          >
            {job.title}
          </Link>
        </CardTitle>
        <CardDescription className="truncate">
          {job.department} · {job.location} · {JOB_TYPE_LABEL[job.type]}
        </CardDescription>
        <CardAction className="relative z-10 flex items-center gap-1">
          <JobStatusBadge status={job.status} />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${job.title}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuItem onSelect={() => navigate(`/jobs/${job.id}`)}>
                  <Users />
                  Open pipeline
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate(`/jobs/${job.id}/edit`)}>
                  <Pencil />
                  Edit job
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Status</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={job.status}
                onValueChange={(v) => onStatusChange(job, v as JobStatus)}
              >
                {(Object.keys(JOB_STATUS_LABEL) as JobStatus[]).map((s) => (
                  <DropdownMenuRadioItem key={s} value={s}>
                    {JOB_STATUS_LABEL[s]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant="destructive" onSelect={() => onDelete(job)}>
                  <Trash2 />
                  Delete job
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Salary</dt>
            <dd className="tabular font-medium">{formatSalaryRange(job.salaryMin, job.salaryMax)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Experience</dt>
            <dd className="tabular font-medium">
              {job.expMin}–{job.expMax} yrs
            </dd>
          </div>
        </dl>

        <ul className="flex flex-wrap gap-1.5" aria-label="Top required skills">
          {job.requiredSkills.slice(0, 3).map((s) => (
            <li key={s}>
              <SkillChip skill={s} />
            </li>
          ))}
          {extra > 0 && <li className="self-center text-xs text-muted-foreground">+{extra} more</li>}
        </ul>

        <StageBar stats={stats} />
      </CardContent>

      <Separator />
      <CardFooter className="justify-between text-sm">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Users className="size-4" aria-hidden />
          <span>
            <span className="tabular font-medium text-foreground">{stats.total}</span>{" "}
            {stats.total === 1 ? "candidate" : "candidates"}
          </span>
        </span>
        <span className="text-muted-foreground">
          Avg match{" "}
          <span className="tabular font-semibold text-primary-text">
            {stats.avgMatch === null ? "—" : `${stats.avgMatch}%`}
          </span>
        </span>
      </CardFooter>
    </Card>
  )
}

/** Thin stacked bar: one segment per stage, with a text legend (colour is never alone). */
function StageBar({ stats }: { stats: JobStats }) {
  const present = STAGES.filter((s) => stats.byStage[s] > 0)

  if (stats.total === 0) {
    return (
      <div className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
        <Briefcase className="size-3.5" aria-hidden />
        No applicants yet
      </div>
    )
  }

  return (
    <div className="relative z-10 mt-auto flex flex-col gap-2">
      <div
        className="flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={present.map((s) => `${stats.byStage[s]} ${STAGE_LABEL[s]}`).join(", ")}
      >
        {present.map((s) => (
          <Tooltip key={s}>
            <TooltipTrigger asChild>
              <span
                className={cn("h-full", STAGE_FILL[s])}
                style={{ width: `${(stats.byStage[s] / stats.total) * 100}%` }}
              />
            </TooltipTrigger>
            <TooltipContent>
              {STAGE_LABEL[s]}: {pluralize(stats.byStage[s], "candidate")}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {present.map((s) => (
          <li key={s} className="flex items-center gap-1">
            <span className={cn("size-2 rounded-full", STAGE_FILL[s])} aria-hidden />
            <span className="tabular text-foreground">{stats.byStage[s]}</span> {STAGE_LABEL[s]}
          </li>
        ))}
      </ul>
    </div>
  )
}
