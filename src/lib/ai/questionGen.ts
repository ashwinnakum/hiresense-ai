import {
  BEHAVIOURAL_QUESTIONS,
  GENERIC_QUESTIONS,
  QUESTION_BANK,
  type BankQuestion,
  type QuestionLevel,
} from "@/data/questionBank"
import { normalizeSkill } from "./skills"

export type QuestionKind = "gap" | "depth" | "behavioural"

export interface GeneratedQuestion {
  id: string
  question: string
  /** Skill the question probes, or "Behavioural". */
  skill: string
  level: QuestionLevel
  kind: QuestionKind
}

interface PoolItem {
  id: string
  skill: string
  q: BankQuestion
}

/** Bank questions for one skill; falls back to generic templates. */
function questionsFor(skill: string): BankQuestion[] {
  const canonical = normalizeSkill(skill)
  const bank = QUESTION_BANK[canonical]
  if (bank?.length) return bank
  return GENERIC_QUESTIONS.map((g) => ({ ...g, q: g.q.replaceAll("{skill}", canonical) }))
}

/**
 * Interleaves the skills' questions (round 1 of every skill, then round 2…)
 * so two neighbouring picks always cover two different skills.
 */
function buildPool(skills: string[]): PoolItem[] {
  const unique = [...new Set(skills.map(normalizeSkill))]
  const lists = unique.map((skill) => ({ skill, qs: questionsFor(skill) }))
  const rounds = Math.max(0, ...lists.map((l) => l.qs.length))
  const pool: PoolItem[] = []
  for (let r = 0; r < rounds; r++) {
    for (const { skill, qs } of lists) {
      if (r < qs.length) pool.push({ id: `${skill}#${r}`, skill, q: qs[r] })
    }
  }
  return pool
}

/** Takes up to `n` unused items, starting at a seed-based offset (wraps around). */
function take(pool: PoolItem[], n: number, offset: number, used: Set<string>): PoolItem[] {
  const out: PoolItem[] = []
  for (let i = 0; i < pool.length && out.length < n; i++) {
    const item = pool[(offset + i) % pool.length]
    if (used.has(item.id)) continue
    used.add(item.id)
    out.push(item)
  }
  return out
}

/**
 * Rule-based interview questions: 2 probe missing skills (gaps), 2 go deeper
 * on matched skills, 1 behavioural. A different `seed` rotates the picks, so
 * "Regenerate" gives a new set. Always returns 5 questions.
 */
export function generateQuestions({
  matched,
  missing,
  seed = 0,
}: {
  matched: string[]
  missing: string[]
  seed?: number
}): GeneratedQuestion[] {
  const s = Math.abs(Math.trunc(seed))
  const gapPool = buildPool(missing)
  const depthPool = buildPool(matched)
  const used = new Set<string>()
  const offset = (pool: PoolItem[]) => (pool.length ? (s * 2) % pool.length : 0)

  const gaps = take(gapPool, 2, offset(gapPool), used)
  // Fewer than 2 gaps (strong candidate): spend the free slots on depth.
  const depth = take(depthPool, 4 - gaps.length, offset(depthPool), used)
  // If there were too few matched skills, top up from the gap pool.
  const extraGaps = take(gapPool, 4 - gaps.length - depth.length, offset(gapPool) + 2, used)

  const toQuestion = (kind: QuestionKind) => (item: PoolItem): GeneratedQuestion => ({
    id: `${kind}:${item.id}`,
    question: item.q.q,
    skill: item.skill,
    level: item.q.level,
    kind,
  })

  const technical = [
    ...[...gaps, ...extraGaps].map(toQuestion("gap")),
    ...depth.map(toQuestion("depth")),
  ]

  // No skills at all (or a tiny pool): fill with generic role questions.
  for (let i = 0; technical.length < 4 && i < GENERIC_QUESTIONS.length; i++) {
    const g = GENERIC_QUESTIONS[(s + i) % GENERIC_QUESTIONS.length]
    technical.push({
      id: `generic:${i}`,
      question: g.q.replaceAll("{skill}", "the core skills of this role"),
      skill: "General",
      level: g.level,
      kind: "depth",
    })
  }

  const b = BEHAVIOURAL_QUESTIONS[s % BEHAVIOURAL_QUESTIONS.length]
  return [
    ...technical.slice(0, 4),
    { id: `behavioural:${s % BEHAVIOURAL_QUESTIONS.length}`, question: b.q, skill: "Behavioural", level: b.level, kind: "behavioural" },
  ]
}

/** Plain-text version for "Copy all". */
export function questionsToText(questions: GeneratedQuestion[], heading?: string): string {
  const lines = questions.map((q, i) => `${i + 1}. [${q.skill} · ${q.level}] ${q.question}`)
  return heading ? [heading, "", ...lines].join("\n") : lines.join("\n")
}
