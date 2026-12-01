import type { Job } from "@/types"
import { JOB_TYPE_LABEL } from "@/lib/constants"

export type JdInput = Pick<
  Job,
  "title" | "department" | "location" | "type" | "expMin" | "expMax" | "requiredSkills" | "niceToHaveSkills"
>

type Seniority = "junior" | "mid" | "senior"

/** Seniority comes from the minimum experience asked for. */
export function seniorityFor(expMin: number): Seniority {
  if (!Number.isFinite(expMin) || expMin < 2) return "junior"
  if (expMin < 5) return "mid"
  return "senior"
}

const TONE: Record<Seniority, { intro: string; verbs: [string, string, string]; growth: string }> = {
  junior: {
    intro: "This is a great role to grow your skills alongside experienced engineers who love to mentor.",
    verbs: ["Build and ship well-scoped features", "Learn our codebase and best practices through code reviews", "Fix bugs and improve test coverage"],
    growth: "A clear path to a mid-level role within 12–18 months.",
  },
  mid: {
    intro: "You will own features end to end and help the team ship with confidence.",
    verbs: ["Own features from design to release", "Review code and share knowledge with the team", "Improve performance, quality and developer experience"],
    growth: "Room to lead small projects and mentor junior teammates.",
  },
  senior: {
    intro: "You will set the technical direction for the team and raise the bar for quality.",
    verbs: ["Lead the design of complex systems and key technical decisions", "Mentor engineers and drive engineering best practices", "Partner with product and design to shape the roadmap"],
    growth: "High ownership, with a path to staff or lead roles.",
  },
}

const list = (items: string[]) => items.map((s) => `• ${s}`).join("\n")

function joinSkills(skills: string[]) {
  if (skills.length <= 1) return skills.join("")
  return `${skills.slice(0, -1).join(", ")} and ${skills[skills.length - 1]}`
}

function expRange(min: number, max: number) {
  const lo = Number.isFinite(min) ? min : 0
  const hi = Number.isFinite(max) && max >= lo ? max : lo
  if (lo === 0 && hi <= 1) return "0–1 years of experience (freshers welcome)"
  return lo === hi ? `${lo}+ years of experience` : `${lo}–${hi} years of experience`
}

/**
 * Rule-based job description: a fixed template filled from the form values.
 * Wording changes with seniority (junior / mid / senior).
 */
export function generateJobDescription(input: JdInput): string {
  const level = seniorityFor(input.expMin)
  const tone = TONE[level]
  const title = input.title.trim() || "this role"
  const team = input.department ? `${input.department} team` : "team"
  const where =
    input.type === "remote" || input.location.toLowerCase() === "remote"
      ? "fully remote"
      : `${JOB_TYPE_LABEL[input.type].toLowerCase()} in ${input.location.trim() || "our office"}`
  const required = input.requiredSkills
  const nice = input.niceToHaveSkills

  const sections = [
    `About the role\nWe are hiring a ${level === "mid" ? "" : `${level} `}${title} to join our ${team}. This is a ${where} position. ${tone.intro}`,
    `What you'll do\n${list([
      ...tone.verbs,
      required.length ? `Work daily with ${joinSkills(required.slice(0, 3))}` : "Work with a modern, well-tested stack",
    ])}`,
    `What we're looking for\n${list([
      expRange(input.expMin, input.expMax),
      ...required.map((s) => `Hands-on experience with ${s}`),
      "Clear written and spoken communication",
    ])}`,
  ]
  if (nice.length) sections.push(`Nice to have\n${list(nice.map((s) => `Exposure to ${s}`))}`)
  sections.push(`Why join us\n${list([tone.growth, "A friendly team that values ownership and learning"])}`)

  return sections.join("\n\n")
}
