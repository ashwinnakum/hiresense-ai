import { z } from "zod"


/** Indian mobile: optional +91, 10 digits starting 6–9, optional space/dash in the middle. */
const INDIAN_PHONE = /^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/

export const NO_JOB = "none"

export const addCandidateSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(60, "Keep it under 60 characters"),
  email: z.email("Enter a valid email address"),
  phone: z.union([
    z.literal(""),
    z.string().trim().regex(INDIAN_PHONE, "Use a 10-digit Indian mobile, e.g. +91 98765 43210"),
  ]),
  title: z.string().trim().min(2, "Enter the current job title").max(80),
  location: z.string().trim().min(2, "Enter a city").max(60),
  experienceYears: z
    .number({ error: "Enter years of experience" })
    .min(0, "Cannot be negative")
    .max(40, "Must be 40 or less"),
  skills: z.array(z.string()).min(1, "Pick at least one skill"),
  source: z.enum(["linkedin", "naukri", "referral", "website"]),
  jobId: z.string(),
  openToRelocate: z.boolean(),
  resumeText: z.string().max(10000, "Resume text is too long"),
})

export type AddCandidateValues = z.infer<typeof addCandidateSchema>

export const ADD_CANDIDATE_DEFAULTS: AddCandidateValues = {
  name: "",
  email: "",
  phone: "",
  title: "",
  location: "",
  experienceYears: 0,
  skills: [],
  source: "linkedin",
  jobId: NO_JOB,
  openToRelocate: false,
  resumeText: "",
}

/** Same palette as the demo data, so new avatars match the seeded ones. */
export const AVATAR_COLORS = ["#1d8373", "#2e75b5", "#ae5775", "#b45309", "#6b5bb5", "#3f7d4a", "#9a4f2e"]

export function pickAvatarColor(name: string) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}
