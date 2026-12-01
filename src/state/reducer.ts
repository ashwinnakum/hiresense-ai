import type { AppData, Candidate, Interview, InterviewStatus, Job, Stage } from "@/types"
import { createSeedData } from "@/data/seed"
import { STAGE_LABEL } from "@/lib/constants"

export type Action =
  | { type: "ADD_JOB"; job: Job }
  | { type: "UPDATE_JOB"; job: Job }
  | { type: "DELETE_JOB"; id: string }
  | { type: "ADD_CANDIDATE"; candidate: Candidate; jobId?: string }
  | { type: "UPDATE_CANDIDATE"; candidate: Candidate }
  | { type: "DELETE_CANDIDATE"; id: string }
  | { type: "APPLY_TO_JOB"; candidateId: string; jobId: string }
  | { type: "MOVE_STAGE"; applicationId: string; stage: Stage }
  | { type: "ADD_NOTE"; applicationId: string; text: string }
  | { type: "DELETE_NOTE"; applicationId: string; noteId: string }
  | { type: "ADD_INTERVIEW"; interview: Interview }
  | { type: "SET_INTERVIEW_STATUS"; id: string; status: InterviewStatus }
  | { type: "RESET_DEMO" }
  | { type: "CLEAR_ALL" }

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const now = () => new Date().toISOString()

function newApplication(candidateId: string, jobId: string) {
  const at = now()
  return {
    id: uid("app"),
    candidateId,
    jobId,
    stage: "applied" as Stage,
    appliedAt: at,
    stageChangedAt: at,
    timeline: [{ at, text: "Applied" }],
    notes: [],
  }
}

export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "ADD_JOB":
      return { ...state, jobs: [action.job, ...state.jobs] }
    case "UPDATE_JOB":
      return { ...state, jobs: state.jobs.map((j) => (j.id === action.job.id ? action.job : j)) }
    case "DELETE_JOB": {
      const removedApps = new Set(state.applications.filter((a) => a.jobId === action.id).map((a) => a.id))
      return {
        ...state,
        jobs: state.jobs.filter((j) => j.id !== action.id),
        applications: state.applications.filter((a) => !removedApps.has(a.id)),
        interviews: state.interviews.filter((i) => !removedApps.has(i.applicationId)),
      }
    }
    case "ADD_CANDIDATE":
      return {
        ...state,
        candidates: [action.candidate, ...state.candidates],
        applications: action.jobId
          ? [newApplication(action.candidate.id, action.jobId), ...state.applications]
          : state.applications,
      }
    case "UPDATE_CANDIDATE":
      return {
        ...state,
        candidates: state.candidates.map((c) => (c.id === action.candidate.id ? action.candidate : c)),
      }
    case "DELETE_CANDIDATE": {
      const removedApps = new Set(state.applications.filter((a) => a.candidateId === action.id).map((a) => a.id))
      return {
        ...state,
        candidates: state.candidates.filter((c) => c.id !== action.id),
        applications: state.applications.filter((a) => !removedApps.has(a.id)),
        interviews: state.interviews.filter((i) => !removedApps.has(i.applicationId)),
      }
    }
    case "APPLY_TO_JOB": {
      const exists = state.applications.some(
        (a) => a.candidateId === action.candidateId && a.jobId === action.jobId
      )
      if (exists) return state
      return { ...state, applications: [newApplication(action.candidateId, action.jobId), ...state.applications] }
    }
    case "MOVE_STAGE":
      return {
        ...state,
        applications: state.applications.map((a) => {
          if (a.id !== action.applicationId || a.stage === action.stage) return a
          const at = now()
          return {
            ...a,
            stage: action.stage,
            stageChangedAt: at,
            timeline: [...a.timeline, { at, text: `Moved to ${STAGE_LABEL[action.stage]}` }],
          }
        }),
      }
    case "ADD_NOTE":
      return {
        ...state,
        applications: state.applications.map((a) =>
          a.id === action.applicationId
            ? { ...a, notes: [{ id: uid("note"), at: now(), text: action.text }, ...a.notes] }
            : a
        ),
      }
    case "DELETE_NOTE":
      return {
        ...state,
        applications: state.applications.map((a) =>
          a.id === action.applicationId ? { ...a, notes: a.notes.filter((n) => n.id !== action.noteId) } : a
        ),
      }
    case "ADD_INTERVIEW": {
      const at = now()
      return {
        ...state,
        interviews: [...state.interviews, action.interview],
        applications: state.applications.map((a) =>
          a.id === action.interview.applicationId
            ? { ...a, timeline: [...a.timeline, { at, text: "Interview scheduled" }] }
            : a
        ),
      }
    }
    case "SET_INTERVIEW_STATUS":
      return {
        ...state,
        interviews: state.interviews.map((i) => (i.id === action.id ? { ...i, status: action.status } : i)),
      }
    case "RESET_DEMO":
      return createSeedData()
    case "CLEAR_ALL":
      return { jobs: [], candidates: [], applications: [], interviews: [] }
  }
}
