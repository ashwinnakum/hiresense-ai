import type { EnrichedApplication } from "@/state/hooks"
import type { Candidate, Interview, Job, Source, Stage } from "@/types"
import { PIPELINE_STAGES } from "@/lib/constants"

const DAY = 24 * 60 * 60 * 1000

export const isActiveStage = (stage: Stage) => stage !== "hired" && stage !== "rejected"

export interface DashboardStats {
  openJobs: number
  openDepartments: number
  activeCandidates: number
  newApplications7d: number
  interviewsThisWeek: number
  interviewsToday: number
  avgMatch: number | null
  strongMatches: number
}

/** All numbers for the four stat cards, computed from real data only. */
export function computeStats(
  jobs: Job[],
  enriched: EnrichedApplication[],
  interviews: Interview[],
  now: number
): DashboardStats {
  const open = jobs.filter((j) => j.status === "open")
  const active = enriched.filter((e) => isActiveStage(e.application.stage))
  const weekEnd = now + 7 * DAY
  const todayEnd = new Date(now).setHours(23, 59, 59, 999)

  const upcoming = interviews.filter((i) => {
    const at = new Date(i.at).getTime()
    return i.status === "scheduled" && at >= now && at <= weekEnd
  })

  return {
    openJobs: open.length,
    openDepartments: new Set(open.map((j) => j.department)).size,
    activeCandidates: new Set(active.map((e) => e.candidate.id)).size,
    newApplications7d: enriched.filter((e) => new Date(e.application.appliedAt).getTime() >= now - 7 * DAY).length,
    interviewsThisWeek: upcoming.length,
    interviewsToday: upcoming.filter((i) => new Date(i.at).getTime() <= todayEnd).length,
    avgMatch: active.length ? Math.round(active.reduce((sum, e) => sum + e.match.score, 0) / active.length) : null,
    strongMatches: active.filter((e) => e.match.band === "strong").length,
  }
}

/**
 * How many applications reached each pipeline stage.
 * An application at "interview" also counts for Applied and Screening.
 * Rejected applications are left out, because their last stage is not stored.
 */
export function computeFunnel(enriched: EnrichedApplication[]) {
  const reached = enriched
    .map((e) => PIPELINE_STAGES.indexOf(e.application.stage))
    .filter((index) => index >= 0)
  return PIPELINE_STAGES.map((stage, index) => ({
    stage,
    count: reached.filter((r) => r >= index).length,
  }))
}

export const SOURCES: Source[] = ["linkedin", "naukri", "referral", "website"]

export function computeSources(candidates: Candidate[]) {
  return SOURCES.map((source) => ({
    source,
    count: candidates.filter((c) => c.source === source).length,
    fill: `var(--color-${source})`,
  }))
}

/** Stage counts per open job (rejected left out), for the stacked bars. */
export function computePipelineByJob(jobs: Job[], enriched: EnrichedApplication[]) {
  return jobs
    .filter((j) => j.status === "open")
    .map((job) => {
      const apps = enriched.filter((e) => e.job.id === job.id)
      const counts = Object.fromEntries(
        PIPELINE_STAGES.map((s) => [s, apps.filter((e) => e.application.stage === s).length])
      ) as Record<Stage, number>
      const total = PIPELINE_STAGES.reduce((sum, s) => sum + counts[s], 0)
      return { job, counts, total }
    })
    .sort((a, b) => b.total - a.total)
}
