import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router"
import type { Application, Candidate, Job, MatchResult, ScoreBand, Stage } from "@/types"
import { STAGES } from "@/lib/constants"
import { useCandidates, useEnrichedApplications } from "@/state/hooks"

export const PAGE_SIZE = 10

/** One table row: an application, or a candidate who has not applied anywhere yet. */
export interface CandidateRow {
  id: string
  candidate: Candidate
  application: Application | null
  job: Job | null
  match: MatchResult | null
}

export type SortKey = "candidate" | "job" | "score" | "experience" | "stage" | "source" | "applied"
export type SortDir = "asc" | "desc"

const SORT_KEYS: SortKey[] = ["candidate", "job", "score", "experience", "stage", "source", "applied"]
const BANDS: ScoreBand[] = ["strong", "good", "fair", "low"]
export const DEFAULT_SORT: { key: SortKey; dir: SortDir } = { key: "score", dir: "desc" }

export interface ListParams {
  q: string
  job: string | null
  stage: Stage | null
  band: ScoreBand | null
  sort: { key: SortKey; dir: SortDir }
  page: number
}

function parseSort(raw: string | null): ListParams["sort"] {
  if (!raw) return DEFAULT_SORT
  const [key, dir] = raw.split(".")
  if (!SORT_KEYS.includes(key as SortKey)) return DEFAULT_SORT
  return { key: key as SortKey, dir: dir === "asc" ? "asc" : "desc" }
}

/**
 * Table view state kept in the URL (?q=&job=&stage=&band=&sort=score.desc&page=2)
 * so refresh and shared links keep the same view. Defaults stay out of the URL.
 */
export function useListParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const params = useMemo<ListParams>(() => {
    const stage = searchParams.get("stage")
    const band = searchParams.get("band")
    const page = Number.parseInt(searchParams.get("page") ?? "1", 10)
    return {
      q: searchParams.get("q") ?? "",
      job: searchParams.get("job") || null,
      stage: STAGES.includes(stage as Stage) ? (stage as Stage) : null,
      band: BANDS.includes(band as ScoreBand) ? (band as ScoreBand) : null,
      sort: parseSort(searchParams.get("sort")),
      page: Number.isFinite(page) && page > 0 ? page : 1,
    }
  }, [searchParams])

  /** Sets (or removes when null/empty) params. Any filter change resets the page. */
  const update = useCallback(
    (patch: Partial<Record<"q" | "job" | "stage" | "band" | "sort" | "page", string | null>>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(patch)) {
            if (v == null || v === "") next.delete(k)
            else next.set(k, v)
          }
          if (!("page" in patch)) next.delete("page")
          if (next.get("page") === "1") next.delete("page")
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const toggleSort = useCallback(
    (key: SortKey) => {
      const cur = params.sort
      // Text columns start A→Z; number/date columns start high→low.
      const firstDir: SortDir = key === "candidate" || key === "job" || key === "source" || key === "stage" ? "asc" : "desc"
      const dir: SortDir = cur.key === key ? (cur.dir === "asc" ? "desc" : "asc") : firstDir
      const isDefault = key === DEFAULT_SORT.key && dir === DEFAULT_SORT.dir
      update({ sort: isDefault ? null : `${key}.${dir}` })
    },
    [params.sort, update]
  )

  const clearFilters = useCallback(() => update({ q: null, job: null, stage: null, band: null }), [update])

  const hrefForPage = useCallback(
    (page: number) => {
      const next = new URLSearchParams(searchParams)
      if (page <= 1) next.delete("page")
      else next.set("page", String(page))
      const s = next.toString()
      return s ? `?${s}` : "?"
    },
    [searchParams]
  )

  const hasFilters = Boolean(params.q || params.job || params.stage || params.band)

  return { params, update, toggleSort, clearFilters, hrefForPage, hasFilters }
}

const stageIndex = (row: CandidateRow) => (row.application ? STAGES.indexOf(row.application.stage) : -1)

const SORTERS: Record<SortKey, (a: CandidateRow, b: CandidateRow) => number> = {
  candidate: (a, b) => a.candidate.name.localeCompare(b.candidate.name),
  job: (a, b) => (a.job?.title ?? "").localeCompare(b.job?.title ?? ""),
  score: (a, b) => (a.match?.score ?? -1) - (b.match?.score ?? -1),
  experience: (a, b) => a.candidate.experienceYears - b.candidate.experienceYears,
  stage: (a, b) => stageIndex(a) - stageIndex(b),
  source: (a, b) => a.candidate.source.localeCompare(b.candidate.source),
  applied: (a, b) => (a.application?.appliedAt ?? "").localeCompare(b.application?.appliedAt ?? ""),
}

/** Search + filters + sort. Search matches name, email or any skill. */
export function filterAndSortRows(rows: CandidateRow[], params: ListParams): CandidateRow[] {
  const q = params.q.trim().toLowerCase()
  const filtered = rows.filter((r) => {
    if (params.job && r.job?.id !== params.job) return false
    if (params.stage && r.application?.stage !== params.stage) return false
    if (params.band && r.match?.band !== params.band) return false
    if (!q) return true
    const c = r.candidate
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.skills.some((s) => s.toLowerCase().includes(q))
    )
  })
  const sorter = SORTERS[params.sort.key]
  const dir = params.sort.dir === "asc" ? 1 : -1
  // Ties fall back to name so the order is stable between renders.
  return filtered.sort((a, b) => sorter(a, b) * dir || SORTERS.candidate(a, b))
}

/** Page numbers with gaps, e.g. [1, "gap", 4, 5, 6, "gap", 12]. */
export function pageList(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap")
    out.push(p)
  })
  return out
}

/** Every application as a row, plus candidates who have not applied to any job. */
export function useCandidateRows(): CandidateRow[] {
  const enriched = useEnrichedApplications()
  const candidates = useCandidates()
  return useMemo(() => {
    const rows: CandidateRow[] = enriched.map((e) => ({ id: e.application.id, ...e }))
    const applied = new Set(enriched.map((e) => e.candidate.id))
    for (const candidate of candidates) {
      if (!applied.has(candidate.id)) {
        rows.push({ id: `cand:${candidate.id}`, candidate, application: null, job: null, match: null })
      }
    }
    return rows
  }, [enriched, candidates])
}
