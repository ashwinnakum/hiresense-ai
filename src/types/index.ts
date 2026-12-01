export type Stage =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "hired"
  | "rejected"

export type JobStatus = "open" | "paused" | "closed"
export type JobType = "full-time" | "part-time" | "remote" | "contract"
export type Source = "linkedin" | "naukri" | "referral" | "website"
export type ScoreBand = "strong" | "good" | "fair" | "low"

export interface Job {
  id: string
  title: string
  department: string
  location: string
  type: JobType
  expMin: number
  expMax: number
  salaryMin: number
  salaryMax: number
  requiredSkills: string[]
  niceToHaveSkills: string[]
  description: string
  status: JobStatus
  createdAt: string
}

export interface Candidate {
  id: string
  name: string
  email: string
  phone: string
  title: string
  location: string
  openToRelocate: boolean
  experienceYears: number
  skills: string[]
  resumeText: string
  source: Source
  avatarColor: string
}

export interface TimelineEntry {
  at: string
  text: string
}

export interface Note {
  id: string
  at: string
  text: string
}

/** Links one candidate to one job and tracks the hiring stage. */
export interface Application {
  id: string
  candidateId: string
  jobId: string
  stage: Stage
  appliedAt: string
  stageChangedAt: string
  timeline: TimelineEntry[]
  notes: Note[]
}

export type InterviewType = "video" | "onsite" | "phone"
export type InterviewStatus = "scheduled" | "done" | "cancelled"

export interface Interview {
  id: string
  applicationId: string
  at: string
  type: InterviewType
  interviewer: string
  status: InterviewStatus
}

export interface AppData {
  jobs: Job[]
  candidates: Candidate[]
  applications: Application[]
  interviews: Interview[]
}

export interface MatchResult {
  score: number
  band: ScoreBand
  matched: string[]
  missing: string[]
  matchedNice: string[]
  breakdown: {
    required: number
    nice: number
    experience: number
    location: number
  }
}

export interface ParsedResume {
  name: string | null
  email: string | null
  phone: string | null
  experienceYears: number | null
  skills: string[]
  foundFields: number
  totalFields: number
}
