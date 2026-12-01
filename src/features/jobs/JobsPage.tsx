import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import { BriefcaseBusiness, Plus, Search, SearchX } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PageHeader, PageTransition, StaggerItem } from "@/components/shared/misc"
import { useAppDispatch, useEnrichedApplications, useJobs } from "@/state/hooks"
import { DEPARTMENTS, JOB_STATUS_LABEL, STAGES } from "@/lib/constants"
import { pluralize } from "@/lib/format"
import type { Job, JobStatus, Stage } from "@/types"
import { JobCard, type JobStats } from "./JobCard"

type StatusFilter = JobStatus | "all"

const emptyStages = () => Object.fromEntries(STAGES.map((s) => [s, 0])) as Record<Stage, number>

export default function JobsPage() {
  const jobs = useJobs()
  const enriched = useEnrichedApplications()
  const dispatch = useAppDispatch()

  const [query, setQuery] = useState("")
  const [department, setDepartment] = useState("all")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  // The job stays set while the dialog animates out, so its text does not flicker.
  const [toDelete, setToDelete] = useState<Job | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  // Debounce search by 250ms.
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query), 250)
    return () => window.clearTimeout(t)
  }, [query])

  // Candidate count per stage and average match, per job.
  const statsByJob = useMemo(() => {
    const acc = new Map<string, { total: number; byStage: Record<Stage, number>; scoreSum: number }>()
    for (const { application, match } of enriched) {
      let s = acc.get(application.jobId)
      if (!s) acc.set(application.jobId, (s = { total: 0, byStage: emptyStages(), scoreSum: 0 }))
      s.total += 1
      s.byStage[application.stage] += 1
      s.scoreSum += match.score
    }
    const out = new Map<string, JobStats>()
    for (const [id, s] of acc) {
      out.set(id, { total: s.total, byStage: s.byStage, avgMatch: Math.round(s.scoreSum / s.total) })
    }
    return out
  }, [enriched])

  const departments = useMemo(
    () => Array.from(new Set([...DEPARTMENTS, ...jobs.map((j) => j.department)])).sort(),
    [jobs]
  )

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    return jobs.filter(
      (j) =>
        (!q || j.title.toLowerCase().includes(q)) &&
        (department === "all" || j.department === department) &&
        (status === "all" || j.status === status)
    )
  }, [jobs, debouncedQuery, department, status])

  const isFiltered = query.trim() !== "" || department !== "all" || status !== "all"
  const openCount = jobs.filter((j) => j.status === "open").length

  function clearFilters() {
    setQuery("")
    setDebouncedQuery("")
    setDepartment("all")
    setStatus("all")
  }

  function changeStatus(job: Job, next: JobStatus) {
    if (job.status === next) return
    dispatch({ type: "UPDATE_JOB", job: { ...job, status: next } })
    toast.success(`${job.title} is now ${JOB_STATUS_LABEL[next].toLowerCase()}`)
  }

  function confirmDelete() {
    if (!toDelete) return
    dispatch({ type: "DELETE_JOB", id: toDelete.id })
    toast.success(`Deleted ${toDelete.title}`)
    setDeleteOpen(false)
  }

  const deleteCount = toDelete ? (statsByJob.get(toDelete.id)?.total ?? 0) : 0
  const noStats: JobStats = { total: 0, byStage: emptyStages(), avgMatch: null }

  return (
    <PageTransition>
      <PageHeader
        title="Jobs"
        description={
          jobs.length
            ? `${pluralize(jobs.length, "job")} · ${openCount} open for applications`
            : "Create a job to start building a pipeline."
        }
        actions={
          <Button asChild>
            <Link to="/jobs/new">
              <Plus data-icon="inline-start" />
              New job
            </Link>
          </Button>
        }
      />

      {jobs.length === 0 ? (
        <Empty className="min-h-[50svh] border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BriefcaseBusiness />
            </EmptyMedia>
            <EmptyTitle>No jobs yet</EmptyTitle>
            <EmptyDescription>
              Add your first job. HireSense uses its skills and experience range to score every candidate.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/jobs/new">
                <Plus data-icon="inline-start" />
                Create a job
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <InputGroup className="lg:max-w-xs">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                placeholder="Search by title…"
                aria-label="Search jobs by title"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </InputGroup>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="w-full sm:w-48" aria-label="Filter by department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All departments</SelectItem>
                    {departments.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={0}
                aria-label="Filter by status"
                value={status}
                onValueChange={(v) => v && setStatus(v as StatusFilter)}
                className="w-full sm:w-auto"
              >
                <ToggleGroupItem value="all" className="flex-1 sm:flex-none">
                  All
                </ToggleGroupItem>
                {(Object.keys(JOB_STATUS_LABEL) as JobStatus[]).map((s) => (
                  <ToggleGroupItem key={s} value={s} className="flex-1 sm:flex-none">
                    {JOB_STATUS_LABEL[s]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            {isFiltered && (
              <p className="text-sm text-muted-foreground lg:ml-auto" aria-live="polite">
                {pluralize(filtered.length, "result")}
              </p>
            )}
          </div>

          {filtered.length === 0 ? (
            <Empty className="min-h-[40svh] border border-dashed">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX />
                </EmptyMedia>
                <EmptyTitle>No jobs match these filters</EmptyTitle>
                <EmptyDescription>Try a different title, department or status.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((job, i) => (
                <StaggerItem key={job.id} index={i} className="h-full">
                  <JobCard
                    job={job}
                    stats={statsByJob.get(job.id) ?? noStats}
                    onStatusChange={changeStatus}
                    onDelete={(j) => {
                      setToDelete(j)
                      setDeleteOpen(true)
                    }}
                  />
                </StaggerItem>
              ))}
            </div>
          )}
        </>
      )}

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.title}?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteCount > 0
                ? `This also removes ${pluralize(deleteCount, "application")} and their interviews. This cannot be undone.`
                : "This job has no applications. This cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}>
              Delete job
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageTransition>
  )
}
