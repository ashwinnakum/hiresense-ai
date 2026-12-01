import { useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { Link, useNavigate, useParams } from "react-router"
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { BriefcaseBusiness, Gauge, IndianRupee, MapPin, Pencil, SearchX, Sparkles, UserPlus, Users } from "lucide-react"
import { toast } from "sonner"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { AiButton } from "@/components/shared/ai"
import { JobStatusBadge } from "@/components/shared/badges"
import { PageTransition, StaggerItem } from "@/components/shared/misc"
import { useAppDispatch, useEnrichedApplications, useJob, type EnrichedApplication } from "@/state/hooks"
import { JOB_TYPE_LABEL, PIPELINE_STAGES, STAGES, STAGE_LABEL } from "@/lib/constants"
import { formatSalaryRange, pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Stage } from "@/types"
import { KanbanCard, KanbanCardView } from "./KanbanCard"
import { KanbanColumn } from "./KanbanColumn"

/** Pointer: the column under the cursor. Keyboard: the closest overlapping target. */
const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args)
  return hits.length ? hits : rectIntersection(args)
}

const stageOf = (data: { current?: Record<string, unknown> } | undefined) =>
  data?.current?.stage as Stage | undefined

export default function PipelinePage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const job = useJob(jobId)
  const all = useEnrichedApplications()
  const dispatch = useAppDispatch()

  // "Days in stage" is computed against one timestamp per visit.
  const [now] = useState(() => Date.now())
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
  const [overStage, setOverStage] = useState<Stage | null>(null)
  const [rejectedOpen, setRejectedOpen] = useState(false)

  const items = useMemo(() => all.filter((e) => e.job.id === jobId), [all, jobId])

  const byStage = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((s) => [s, [] as EnrichedApplication[]])) as Record<
      Stage,
      EnrichedApplication[]
    >
    for (const e of items) map[e.application.stage].push(e)
    for (const s of STAGES) map[s].sort((a, b) => b.match.score - a.match.score)
    return map
  }, [items])

  const byId = useMemo(() => new Map(items.map((e) => [e.application.id, e])), [items])
  const active = activeId ? byId.get(String(activeId)) : undefined

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const summary = useMemo(() => {
    const total = items.length
    const avg = total ? Math.round(items.reduce((sum, e) => sum + e.match.score, 0) / total) : null
    const strong = items.filter((e) => e.match.score >= 80).length
    return { total, avg, strong }
  }, [items])

  function move(item: EnrichedApplication, stage: Stage) {
    if (item.application.stage === stage) return
    dispatch({ type: "MOVE_STAGE", applicationId: item.application.id, stage })
    toast.success(`Moved ${item.candidate.name} to ${STAGE_LABEL[stage]}`)
  }

  function onDragStart(e: DragStartEvent) {
    setActiveId(e.active.id)
  }
  function onDragOver(e: DragOverEvent) {
    setOverStage(stageOf(e.over?.data) ?? null)
  }
  function onDragEnd(e: DragEndEvent) {
    const target = stageOf(e.over?.data)
    const item = byId.get(String(e.active.id))
    setActiveId(null)
    setOverStage(null)
    if (item && target) move(item, target)
  }
  function onDragCancel() {
    setActiveId(null)
    setOverStage(null)
  }

  // Screen-reader messages use names and stage labels instead of raw ids.
  const nameOf = (id: UniqueIdentifier) => byId.get(String(id))?.candidate.name ?? "Candidate"
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}. Use arrow keys to choose a stage, Space to drop.`,
    onDragOver: ({ active, over }) => {
      const s = stageOf(over?.data)
      return s ? `${nameOf(active.id)} is over ${STAGE_LABEL[s]}.` : undefined
    },
    onDragEnd: ({ active, over }) => {
      const s = stageOf(over?.data)
      return s ? `${nameOf(active.id)} moved to ${STAGE_LABEL[s]}.` : `${nameOf(active.id)} was not moved.`
    },
    onDragCancel: ({ active }) => `Move cancelled. ${nameOf(active.id)} stays where it was.`,
  }

  if (!job) {
    return (
      <PageTransition>
        <Empty className="min-h-[60svh]">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>Job not found</EmptyTitle>
            <EmptyDescription>This job may have been deleted, or the link is wrong.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/jobs">Back to jobs</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </PageTransition>
    )
  }

  const stats = [
    { label: "Candidates", value: String(summary.total), icon: Users },
    { label: "Avg match", value: summary.avg === null ? "—" : `${summary.avg}%`, icon: Gauge },
    { label: "Strong matches", value: String(summary.strong), hint: "80%+", icon: Sparkles },
  ]

  return (
    <PageTransition>
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/jobs">Jobs</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[60vw] truncate">{job.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
              <JobStatusBadge status={job.status} />
            </div>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden />
                {job.location}
              </li>
              <li className="flex items-center gap-1.5">
                <BriefcaseBusiness className="size-4" aria-hidden />
                {JOB_TYPE_LABEL[job.type]} · {job.department}
              </li>
              <li className="flex items-center gap-1.5">
                <IndianRupee className="size-4" aria-hidden />
                <span className="tabular">{formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link to={`/jobs/${job.id}/edit`}>
                <Pencil data-icon="inline-start" />
                Edit job
              </Link>
            </Button>
            <AiButton onClick={() => navigate(`/ai-studio?job=${job.id}`)}>Find matches</AiButton>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {stats.map(({ label, value, hint, icon: Icon }, i) => (
          <StaggerItem key={label} index={i}>
            <div className="flex items-center gap-3 rounded-xl border bg-card p-3 sm:p-4">
              <span className="hidden size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary-text sm:grid">
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-col">
                <dt className="truncate text-xs text-muted-foreground">
                  {label}
                  {hint && <span className="hidden sm:inline"> · {hint}</span>}
                </dt>
                <dd className="tabular text-lg font-semibold">{value}</dd>
              </div>
            </div>
          </StaggerItem>
        ))}
      </dl>

      {summary.total === 0 ? (
        <Empty className="min-h-[40svh] border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UserPlus />
            </EmptyMedia>
            <EmptyTitle>No candidates in this pipeline yet</EmptyTitle>
            <EmptyDescription>
              Find people who fit {job.title} in AI Match Studio, or add a candidate from the candidates list.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center">
            <AiButton onClick={() => navigate(`/ai-studio?job=${job.id}`)}>Find matches</AiButton>
            <Button variant="outline" asChild>
              <Link to="/candidates">Browse candidates</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={onDragCancel}
          accessibility={{
            announcements,
            screenReaderInstructions: {
              draggable:
                "To move a candidate, press Space. Use the arrow keys to choose a stage, then press Space again to drop, or Escape to cancel.",
            },
          }}
        >
          <p className="-mb-3 text-xs text-muted-foreground">
            Drag a card to change its stage, or use the{" "}
            <span className="font-medium text-foreground">move</span> button on each card. {pluralize(summary.total, "candidate")}, sorted by match.
          </p>
          {/* w-0 + min-w-full keeps the wide board from stretching the page; it scrolls instead. */}
          <div
            className={cn(
              "-mx-4 flex w-0 min-w-[calc(100%+2rem)] items-stretch gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:min-w-full md:px-0",
              activeId ? "snap-none" : "snap-x snap-proximity scroll-px-4 md:scroll-px-0"
            )}
          >
            {PIPELINE_STAGES.map((stage) => (
              <KanbanColumn
                key={stage}
                stage={stage}
                itemIds={byStage[stage].map((e) => e.application.id)}
                highlighted={overStage === stage}
                dragging={activeId !== null}
              >
                {byStage[stage].map((e) => (
                  <KanbanCard key={e.application.id} item={e} now={now} onMove={move} />
                ))}
              </KanbanColumn>
            ))}
            <KanbanColumn
              stage="rejected"
              itemIds={byStage.rejected.map((e) => e.application.id)}
              highlighted={overStage === "rejected"}
              dragging={activeId !== null}
              collapsible
              collapsed={!rejectedOpen}
              onToggleCollapsed={() => setRejectedOpen((o) => !o)}
            >
              {byStage.rejected.map((e) => (
                <KanbanCard key={e.application.id} item={e} now={now} onMove={move} />
              ))}
            </KanbanColumn>
          </div>

          {/* Portal: the overlay is position:fixed, so keep it outside the animated page wrapper. */}
          {createPortal(
            <DragOverlay>{active ? <KanbanCardView item={active} now={now} overlay /> : null}</DragOverlay>,
            document.body
          )}
        </DndContext>
      )}
    </PageTransition>
  )
}
