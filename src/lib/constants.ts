import type { InterviewType, JobStatus, JobType, ScoreBand, Source, Stage } from "@/types"

export const STAGES: Stage[] = ["applied", "screening", "interview", "offer", "hired", "rejected"]
export const PIPELINE_STAGES: Stage[] = ["applied", "screening", "interview", "offer", "hired"]

export const STAGE_LABEL: Record<Stage, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
}

export const SOURCE_LABEL: Record<Source, string> = {
  linkedin: "LinkedIn",
  naukri: "Naukri",
  referral: "Referral",
  website: "Website",
}

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  open: "Open",
  paused: "Paused",
  closed: "Closed",
}

export const JOB_TYPE_LABEL: Record<JobType, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  remote: "Remote",
  contract: "Contract",
}

export const INTERVIEW_TYPE_LABEL: Record<InterviewType, string> = {
  video: "Video call",
  onsite: "On-site",
  phone: "Phone",
}

export const DEPARTMENTS = ["Engineering", "Mobile", "Design", "Infrastructure", "Analytics", "People", "Sales", "Marketing"]

/** CSS variable per score band, used by MatchRing and ScoreBadge. */
export const BAND_COLOR: Record<ScoreBand, string> = {
  strong: "var(--success)",
  good: "var(--chart-2)",
  fair: "var(--warning)",
  low: "var(--destructive)",
}
