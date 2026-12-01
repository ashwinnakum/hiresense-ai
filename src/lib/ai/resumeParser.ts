import type { ParsedResume } from "@/types"
import { SKILL_TERMS } from "./skills"

const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/
const PHONE_RE = /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/
const YEARS_RE = /(\d{1,2}(?:\.\d)?)\s*\+?\s*(?:years?|yrs?)/gi
const RANGE_RE = /\b(20\d{2}|19\d{2})\s*[-–—to]+\s*(present|current|now|20\d{2}|19\d{2})\b/gi

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function findSkills(text: string): string[] {
  const lower = ` ${text.toLowerCase()} `
  const found = new Set<string>()
  let remaining = lower
  for (const { term, skill } of SKILL_TERMS) {
    // Word-ish boundaries that also work for terms like "c#", ".net", "ci/cd".
    const re = new RegExp(`(^|[^a-z0-9+#.])${escapeRegExp(term)}(?=$|[^a-z0-9+#])`, "i")
    if (re.test(remaining)) {
      found.add(skill)
      // Remove the match so "react native" is not also counted as "react".
      remaining = remaining.replace(re, "$1 ")
    }
  }
  return [...found]
}

function findExperience(text: string): number | null {
  const stated = [...text.matchAll(YEARS_RE)].map((m) => parseFloat(m[1]))
  if (stated.length) return Math.max(...stated)

  const now = new Date().getFullYear()
  let total = 0
  for (const m of text.matchAll(RANGE_RE)) {
    const start = parseInt(m[1], 10)
    const end = /\d/.test(m[2]) ? parseInt(m[2], 10) : now
    if (end >= start) total += end - start
  }
  return total > 0 ? total : null
}

function findName(text: string): string | null {
  for (const line of text.split(/\r?\n/)) {
    const clean = line.trim()
    if (!clean) continue
    const words = clean.split(/\s+/)
    if (words.length >= 2 && words.length <= 4 && !/[\d@:|]/.test(clean)) {
      return clean
    }
    break
  }
  return null
}

/**
 * Rule-based resume parser: dictionary skill matching + regex for contact
 * details and experience. Returns how many fields were found as a confidence hint.
 */
export function parseResume(text: string): ParsedResume {
  const name = findName(text)
  const email = text.match(EMAIL_RE)?.[0] ?? null
  const phone = text.match(PHONE_RE)?.[0]?.replace(/\s+/g, " ") ?? null
  const experienceYears = findExperience(text)
  const skills = findSkills(text)

  const fields = [name, email, phone, experienceYears, skills.length ? skills : null]
  return {
    name,
    email,
    phone,
    experienceYears,
    skills,
    foundFields: fields.filter((f) => f !== null).length,
    totalFields: fields.length,
  }
}
