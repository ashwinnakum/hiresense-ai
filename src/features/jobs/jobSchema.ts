import { z } from "zod"
import type { Job } from "@/types"

const num = (label: string) => z.number({ error: `Enter ${label}` }).int("Use a whole number").min(0, "Cannot be negative")

export const jobSchema = z
  .object({
    title: z.string().trim().min(3, "Title needs at least 3 characters").max(60, "Keep the title under 60 characters"),
    department: z.string().min(1, "Choose a department"),
    location: z.string().trim().min(2, "Enter a location, or “Remote”"),
    type: z.enum(["full-time", "part-time", "remote", "contract"]),
    expMin: num("the minimum years").max(40, "Must be 40 or less"),
    expMax: num("the maximum years").max(40, "Must be 40 or less"),
    salaryMin: num("the minimum salary"),
    salaryMax: num("the maximum salary"),
    requiredSkills: z.array(z.string()).min(2, "Pick at least 2 required skills"),
    niceToHaveSkills: z.array(z.string()),
    description: z.string().trim().min(30, "Write at least 30 characters, or use Generate"),
    status: z.enum(["open", "paused", "closed"]),
  })
  .refine((d) => d.expMax >= d.expMin, { path: ["expMax"], message: "Must be at least the minimum" })
  .refine((d) => d.salaryMax >= d.salaryMin, { path: ["salaryMax"], message: "Must be at least the minimum" })

export type JobFormValues = z.infer<typeof jobSchema>

export const EMPTY_JOB: JobFormValues = {
  title: "",
  department: "",
  location: "",
  type: "full-time",
  expMin: 0,
  expMax: 2,
  salaryMin: 600000,
  salaryMax: 1200000,
  requiredSkills: [],
  niceToHaveSkills: [],
  description: "",
  status: "open",
}

export function toFormValues(job: Job): JobFormValues {
  return {
    title: job.title,
    department: job.department,
    location: job.location,
    type: job.type,
    expMin: job.expMin,
    expMax: job.expMax,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    requiredSkills: [...job.requiredSkills],
    niceToHaveSkills: [...job.niceToHaveSkills],
    description: job.description,
    status: job.status,
  }
}
