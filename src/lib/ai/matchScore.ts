import type { Candidate, Job, MatchResult, ScoreBand } from "@/types"
import { normalizeSkill } from "./skills"

/** Weights of the match formula. They add up to 1. */
export const MATCH_WEIGHTS = {
  required: 0.6,
  nice: 0.15,
  experience: 0.15,
  location: 0.1,
} as const

export function scoreBand(score: number): ScoreBand {
  if (score >= 80) return "strong"
  if (score >= 60) return "good"
  if (score >= 40) return "fair"
  return "low"
}

export const BAND_LABEL: Record<ScoreBand, string> = {
  strong: "Strong",
  good: "Good",
  fair: "Fair",
  low: "Low",
}

function experienceFit(years: number, min: number, max: number): number {
  if (years >= min && years <= max) return 1
  const outside = years < min ? min - years : years - max
  // Over-qualified is penalised half as much as under-qualified.
  const penalty = years < min ? 0.2 : 0.1
  return Math.max(0, 1 - penalty * outside)
}

function locationFit(candidate: Pick<Candidate, "location" | "openToRelocate">, job: Job): number {
  if (job.type === "remote" || job.location.toLowerCase() === "remote") return 1
  if (candidate.location.toLowerCase() === job.location.toLowerCase()) return 1
  if (candidate.openToRelocate) return 0.6
  return 0.2
}

/**
 * Rule-based "AI" match score between a candidate and a job (0-100).
 * score = required×0.60 + niceToHave×0.15 + experience×0.15 + location×0.10
 */
export function matchScore(
  candidate: Pick<Candidate, "skills" | "experienceYears" | "location" | "openToRelocate">,
  job: Job
): MatchResult {
  const have = new Set(candidate.skills.map((s) => normalizeSkill(s).toLowerCase()))
  const has = (s: string) => have.has(normalizeSkill(s).toLowerCase())

  const matched = job.requiredSkills.filter(has)
  const missing = job.requiredSkills.filter((s) => !has(s))
  const matchedNice = job.niceToHaveSkills.filter(has)

  const required = job.requiredSkills.length ? matched.length / job.requiredSkills.length : 1
  const nice = job.niceToHaveSkills.length ? matchedNice.length / job.niceToHaveSkills.length : 1
  const experience = experienceFit(candidate.experienceYears, job.expMin, job.expMax)
  const location = locationFit(candidate, job)

  const raw =
    required * MATCH_WEIGHTS.required +
    nice * MATCH_WEIGHTS.nice +
    experience * MATCH_WEIGHTS.experience +
    location * MATCH_WEIGHTS.location

  const score = Math.round(raw * 100)
  return {
    score,
    band: scoreBand(score),
    matched,
    missing,
    matchedNice,
    breakdown: {
      required: Math.round(required * 100),
      nice: Math.round(nice * 100),
      experience: Math.round(experience * 100),
      location: Math.round(location * 100),
    },
  }
}
