import type { Candidate, Job, MatchResult, ParsedResume } from "@/types"
import { matchScore } from "@/lib/ai/matchScore"
import { normalizeSkill } from "@/lib/ai/skills"
import { AVATAR_COLORS, CITIES } from "@/data/seed"

/** Cities offered in the location select. "Remote" first. */
export const STUDIO_LOCATIONS = ["Remote", ...CITIES]

/** The editable profile the recruiter can correct before adding. */
export interface DraftProfile {
  name: string
  email: string
  phone: string
  experience: string
  location: string
  openToRelocate: boolean
  skills: string[]
}

export interface RankedJob {
  job: Job
  match: MatchResult
  explanation: string
}

/** Finds the first known city mentioned in the resume, else "Remote". */
export function detectLocation(text: string, extra: string[] = []): string {
  const cities = [...new Set([...STUDIO_LOCATIONS, ...extra])].filter((c) => c !== "Remote")
  for (const city of cities) {
    if (new RegExp(`\\b${city}\\b`, "i").test(text)) return city
  }
  return "Remote"
}

export function draftFromParsed(parsed: ParsedResume, text: string, jobLocations: string[]): DraftProfile {
  return {
    name: parsed.name ?? "",
    email: parsed.email ?? "",
    phone: parsed.phone ?? "",
    experience: parsed.experienceYears !== null ? String(parsed.experienceYears) : "",
    location: detectLocation(text, jobLocations),
    openToRelocate: false,
    skills: parsed.skills,
  }
}

export function draftYears(draft: DraftProfile): number {
  const n = parseFloat(draft.experience)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

/** Adds a skill (canonical name), ignoring duplicates. */
export function addSkill(skills: string[], raw: string): string[] {
  const skill = normalizeSkill(raw)
  if (!skill) return skills
  const exists = skills.some((s) => s.toLowerCase() === skill.toLowerCase())
  return exists ? skills : [...skills, skill]
}

const yrs = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)} year${n === 1 ? "" : "s"}`

/** One human sentence built from the score breakdown, e.g. "Has 4 of 4 required skills; in the 3–6 yr range; remote role". */
export function explainMatch(
  candidate: Pick<Candidate, "experienceYears" | "location" | "openToRelocate">,
  job: Job,
  match: MatchResult
): string {
  const parts: string[] = []
  const total = job.requiredSkills.length
  parts.push(total ? `Has ${match.matched.length} of ${total} required skills` : "No required skills listed")

  const y = candidate.experienceYears
  if (y < job.expMin) parts.push(`${yrs(job.expMin - y)} below the ${job.expMin}–${job.expMax} yr range`)
  else if (y > job.expMax) parts.push(`${yrs(y - job.expMax)} above the ${job.expMin}–${job.expMax} yr range`)
  else parts.push(`experience fits the ${job.expMin}–${job.expMax} yr range`)

  const remote = job.type === "remote" || job.location.toLowerCase() === "remote"
  if (remote) parts.push("remote role")
  else if (candidate.location.toLowerCase() === job.location.toLowerCase()) parts.push(`based in ${job.location}`)
  else if (candidate.openToRelocate) parts.push(`open to relocate to ${job.location}`)
  else parts.push(`role is in ${job.location}`)

  return parts.join("; ")
}

/** Scores the draft against every open job, best first. */
export function rankJobs(draft: DraftProfile, jobs: Job[]): RankedJob[] {
  const candidate = {
    skills: draft.skills,
    experienceYears: draftYears(draft),
    location: draft.location,
    openToRelocate: draft.openToRelocate,
  }
  return jobs
    .filter((j) => j.status === "open")
    .map((job) => {
      const match = matchScore(candidate, job)
      return { job, match, explanation: explainMatch(candidate, job, match) }
    })
    .sort((a, b) => b.match.score - a.match.score || a.job.title.localeCompare(b.job.title))
}

export function avatarColorFor(name: string): string {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}
