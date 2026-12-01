import { useMemo } from "react"
import { matchScore } from "@/lib/ai/matchScore"
import type { Application, Candidate, Job, MatchResult } from "@/types"

/** One of the candidate's applications, joined with its job and match. */
export interface AppliedJob {
  application: Application
  job: Job
  match: MatchResult
}

/**
 * What the profile is showing: a real application, or a "compare" preview
 * against a job the candidate has not applied to (nothing is saved).
 */
export type ProfileSelection =
  | ({ kind: "application" } & AppliedJob)
  | { kind: "compare"; application: null; job: Job; match: MatchResult }

export const appValue = (applicationId: string) => `app:${applicationId}`
export const jobValue = (jobId: string) => `job:${jobId}`

export function useProfileSelection(
  candidate: Candidate | undefined,
  applications: Application[],
  jobs: Job[],
  selected: string | null
) {
  const applied = useMemo<AppliedJob[]>(() => {
    if (!candidate) return []
    const byId = new Map(jobs.map((j) => [j.id, j]))
    const out: AppliedJob[] = []
    for (const application of applications) {
      const job = byId.get(application.jobId)
      if (job) out.push({ application, job, match: matchScore(candidate, job) })
    }
    // Best match first: it is also the default selection.
    return out.sort((a, b) => b.match.score - a.match.score)
  }, [candidate, applications, jobs])

  const otherJobs = useMemo(() => {
    const appliedIds = new Set(applied.map((a) => a.job.id))
    return jobs.filter((j) => !appliedIds.has(j.id))
  }, [applied, jobs])

  const selection = useMemo<ProfileSelection | null>(() => {
    if (!candidate) return null
    if (selected?.startsWith("app:")) {
      const hit = applied.find((a) => appValue(a.application.id) === selected)
      if (hit) return { kind: "application", ...hit }
    }
    if (selected?.startsWith("job:")) {
      const jobId = selected.slice(4)
      // After "Apply to this job" the compare preview turns into the real application.
      const hit = applied.find((a) => a.job.id === jobId)
      if (hit) return { kind: "application", ...hit }
      const job = jobs.find((j) => j.id === jobId)
      if (job) return { kind: "compare", application: null, job, match: matchScore(candidate, job) }
    }
    if (applied[0]) return { kind: "application", ...applied[0] }
    const fallback = jobs.find((j) => j.status === "open") ?? jobs[0]
    return fallback ? { kind: "compare", application: null, job: fallback, match: matchScore(candidate, fallback) } : null
  }, [candidate, selected, applied, jobs])

  const value = selection
    ? selection.kind === "application"
      ? appValue(selection.application.id)
      : jobValue(selection.job.id)
    : undefined

  return { applied, otherJobs, selection, value }
}
