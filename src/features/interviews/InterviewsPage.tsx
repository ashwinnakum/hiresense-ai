import NumberFlow from "@number-flow/react"
import {
  format,
  isThisWeek,
  isToday,
  isTomorrow,
  isYesterday,
  startOfDay,
} from "date-fns"
import { CalendarCheck, CalendarClock, CalendarX2, Check, CheckCircle2, Clock, MapPin, Phone, Video, X, XCircle, type LucideIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"
import { CandidateAvatar, PageHeader, PageTransition, StaggerItem } from "@/components/shared/misc"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { INTERVIEW_TYPE_LABEL } from "@/lib/constants"
import { pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useAppDispatch, useAppState } from "@/state/hooks"
import type { Candidate, Interview, InterviewStatus, InterviewType, Job } from "@/types"

type Filter = "upcoming" | "past" | "all"

interface Row {
  interview: Interview
  date: Date
  candidate: Candidate
  job: Job
}

const TYPE_ICON: Record<InterviewType, LucideIcon> = { video: Video, onsite: MapPin, phone: Phone }

const STATUS: Record<InterviewStatus, { label: string; icon: LucideIcon; className: string }> = {
  scheduled: { label: "Scheduled", icon: Clock, className: "bg-secondary text-foreground" },
  done: { label: "Done", icon: CheckCircle2, className: "bg-primary/14 text-primary-text" },
  cancelled: { label: "Cancelled", icon: XCircle, className: "bg-muted text-muted-foreground" },
}

function dayLabel(d: Date) {
  if (isToday(d)) return "Today"
  if (isTomorrow(d)) return "Tomorrow"
  if (isYesterday(d)) return "Yesterday"
  return format(d, "EEE d MMM")
}

const EMPTY_COPY: Record<Filter, { title: string; text: string }> = {
  upcoming: { title: "No upcoming interviews", text: "Schedule one from a candidate's profile and it shows up here." },
  past: { title: "No past interviews", text: "Finished and cancelled interviews are listed here." },
  all: { title: "No interviews yet", text: "Move a candidate to the Interview stage and schedule a call." },
}

export default function InterviewsPage() {
  const { interviews, applications, candidates, jobs } = useAppState()
  const dispatch = useAppDispatch()
  const [filter, setFilter] = useState<Filter>("upcoming")

  const rows = useMemo<Row[]>(() => {
    const appById = new Map(applications.map((a) => [a.id, a]))
    const cById = new Map(candidates.map((c) => [c.id, c]))
    const jById = new Map(jobs.map((j) => [j.id, j]))
    const out: Row[] = []
    for (const interview of interviews) {
      const app = appById.get(interview.applicationId)
      const candidate = app && cById.get(app.candidateId)
      const job = app && jById.get(app.jobId)
      if (candidate && job) out.push({ interview, date: new Date(interview.at), candidate, job })
    }
    return out
  }, [interviews, applications, candidates, jobs])

  const stats = useMemo(() => {
    const scheduled = rows.filter((r) => r.interview.status === "scheduled")
    return {
      today: scheduled.filter((r) => isToday(r.date)).length,
      week: scheduled.filter((r) => isThisWeek(r.date, { weekStartsOn: 1 })).length,
      done: rows.filter((r) => r.interview.status === "done").length,
    }
  }, [rows])

  const groups = useMemo(() => {
    const todayStart = startOfDay(new Date())
    const isUpcoming = (r: Row) => r.interview.status === "scheduled" && r.date >= todayStart
    const list = rows
      .filter((r) => (filter === "all" ? true : filter === "upcoming" ? isUpcoming(r) : !isUpcoming(r)))
      .sort((a, b) => (filter === "past" ? b.date.getTime() - a.date.getTime() : a.date.getTime() - b.date.getTime()))
    const byDay = new Map<string, { label: string; rows: Row[] }>()
    for (const r of list) {
      const key = format(r.date, "yyyy-MM-dd")
      const g = byDay.get(key) ?? { label: dayLabel(r.date), rows: [] }
      g.rows.push(r)
      byDay.set(key, g)
    }
    return [...byDay.entries()]
  }, [rows, filter])

  const setStatus = (row: Row, status: InterviewStatus) => {
    const prev = row.interview.status
    dispatch({ type: "SET_INTERVIEW_STATUS", id: row.interview.id, status })
    const verb = status === "done" ? "marked as done" : "cancelled"
    toast.success(`Interview with ${row.candidate.name} ${verb}`, {
      action: {
        label: "Undo",
        onClick: () => dispatch({ type: "SET_INTERVIEW_STATUS", id: row.interview.id, status: prev }),
      },
    })
  }

  return (
    <PageTransition>
      <PageHeader
        title="Interviews"
        description="Every scheduled call and on-site visit, grouped by day."
        actions={
          <ToggleGroup
            type="single"
            variant="outline"
            spacing={0}
            value={filter}
            onValueChange={(v) => v && setFilter(v as Filter)}
            aria-label="Filter interviews"
          >
            <ToggleGroupItem value="upcoming">Upcoming</ToggleGroupItem>
            <ToggleGroupItem value="past">Past</ToggleGroupItem>
            <ToggleGroupItem value="all">All</ToggleGroupItem>
          </ToggleGroup>
        }
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatTile icon={CalendarClock} label="Today" value={stats.today} />
        <StatTile icon={CalendarCheck} label="This week" value={stats.week} />
        <StatTile icon={CheckCircle2} label="Done" value={stats.done} />
      </div>

      {groups.length === 0 ? (
        <Card>
          <CardContent>
            <Empty className="border border-dashed">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CalendarX2 />
                </EmptyMedia>
                <EmptyTitle>{EMPTY_COPY[filter].title}</EmptyTitle>
                <EmptyDescription>{EMPTY_COPY[filter].text}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                {filter !== "all" && rows.length > 0 ? (
                  <Button variant="outline" onClick={() => setFilter("all")}>
                    Show all interviews
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <Link to="/candidates">Go to candidates</Link>
                  </Button>
                )}
              </EmptyContent>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map(([key, group], gi) => (
            <StaggerItem key={`${filter}-${key}`} index={gi}>
              <Card>
                <CardHeader>
                  <CardTitle className={cn(group.label === "Today" && "text-primary-text")}>{group.label}</CardTitle>
                  <CardDescription>
                    {format(group.rows[0].date, "EEEE, d MMMM")} · {pluralize(group.rows.length, "interview")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-col">
                    {group.rows.map((row, i) => (
                      <li key={row.interview.id} className="flex flex-col">
                        {i > 0 && <Separator className="my-3" />}
                        <InterviewRow row={row} onStatus={setStatus} />
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </div>
      )}
    </PageTransition>
  )
}

function StatTile({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <Icon aria-hidden className="size-3.5" />
          {label}
        </CardDescription>
        <CardTitle className="tabular text-2xl font-semibold">
          <NumberFlow value={value} />
        </CardTitle>
      </CardHeader>
    </Card>
  )
}

function InterviewRow({ row, onStatus }: { row: Row; onStatus: (row: Row, s: InterviewStatus) => void }) {
  const { interview, candidate, job, date } = row
  const TypeIcon = TYPE_ICON[interview.type]
  const status = STATUS[interview.status]
  const inactive = interview.status !== "scheduled"

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <time
          dateTime={interview.at}
          className={cn("tabular w-12 shrink-0 text-sm font-medium", inactive && "text-muted-foreground line-through decoration-muted-foreground/50")}
        >
          {format(date, "HH:mm")}
        </time>
        <CandidateAvatar name={candidate.name} color={candidate.avatarColor} className={cn(inactive && "opacity-60")} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link to={`/candidates/${candidate.id}`} className="truncate text-sm font-medium hover:underline">
            {candidate.name}
          </Link>
          <span className="truncate text-xs text-muted-foreground">{job.title}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-15 text-xs text-muted-foreground sm:w-64 sm:shrink-0 sm:pl-0">
        <span className="flex items-center gap-1.5">
          <TypeIcon aria-hidden className="size-3.5" />
          {INTERVIEW_TYPE_LABEL[interview.type]}
        </span>
        <span className="truncate">with {interview.interviewer}</span>
      </div>

      <div className="flex items-center justify-between gap-2 pl-15 sm:w-56 sm:shrink-0 sm:justify-end sm:pl-0">
        <Badge variant="secondary" className={cn("gap-1 border-0 font-medium", status.className)}>
          <status.icon data-icon="inline-start" />
          {status.label}
        </Badge>
        {!inactive && (
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={() => onStatus(row, "done")}>
              <Check data-icon="inline-start" />
              Mark done
            </Button>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Cancel interview with ${candidate.name}`}
              onClick={() => onStatus(row, "cancelled")}
            >
              <X data-icon="inline-start" />
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
