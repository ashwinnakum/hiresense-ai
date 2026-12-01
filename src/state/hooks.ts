import { useContext, useMemo } from "react"
import type { Application, Candidate, Job, MatchResult } from "@/types"
import { matchScore } from "@/lib/ai/matchScore"
import { AppDispatchContext, AppStateContext } from "./AppStateContext"

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider")
  return ctx
}

export function useAppDispatch() {
  const ctx = useContext(AppDispatchContext)
  if (!ctx) throw new Error("useAppDispatch must be used inside AppStateProvider")
  return ctx
}

export const useJobs = () => useAppState().jobs
export const useCandidates = () => useAppState().candidates
export const useApplications = () => useAppState().applications
export const useInterviews = () => useAppState().interviews

export function useJob(id: string | undefined): Job | undefined {
  const jobs = useJobs()
  return useMemo(() => jobs.find((j) => j.id === id), [jobs, id])
}

export function useCandidate(id: string | undefined): Candidate | undefined {
  const candidates = useCandidates()
  return useMemo(() => candidates.find((c) => c.id === id), [candidates, id])
}

export function useApplicationsByJob(jobId: string | undefined): Application[] {
  const apps = useApplications()
  return useMemo(() => apps.filter((a) => a.jobId === jobId), [apps, jobId])
}

export function useApplicationsByCandidate(candidateId: string | undefined): Application[] {
  const apps = useApplications()
  return useMemo(() => apps.filter((a) => a.candidateId === candidateId), [apps, candidateId])
}

/** Match result for one candidate/job pair (memoised). */
export function useMatch(candidateId: string | undefined, jobId: string | undefined): MatchResult | null {
  const candidate = useCandidate(candidateId)
  const job = useJob(jobId)
  return useMemo(() => (candidate && job ? matchScore(candidate, job) : null), [candidate, job])
}

/**
 * Every application joined with its candidate, job and match score.
 * The main data source for tables, Kanban and dashboard widgets.
 */
export interface EnrichedApplication {
  application: Application
  candidate: Candidate
  job: Job
  match: MatchResult
}

export function useEnrichedApplications(): EnrichedApplication[] {
  const { applications, candidates, jobs } = useAppState()
  return useMemo(() => {
    const cById = new Map(candidates.map((c) => [c.id, c]))
    const jById = new Map(jobs.map((j) => [j.id, j]))
    const out: EnrichedApplication[] = []
    for (const application of applications) {
      const candidate = cById.get(application.candidateId)
      const job = jById.get(application.jobId)
      if (candidate && job) out.push({ application, candidate, job, match: matchScore(candidate, job) })
    }
    return out
  }, [applications, candidates, jobs])
}
