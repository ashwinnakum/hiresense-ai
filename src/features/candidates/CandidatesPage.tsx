import { useEffect, useMemo, useState, type MouseEvent } from "react"
import { SearchXIcon, UsersRoundIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader, PageTransition } from "@/components/shared/misc"
import { pluralize } from "@/lib/format"
import { cn } from "@/lib/utils"
import { AddCandidateDialog } from "./components/AddCandidateDialog"
import { CandidatesTable } from "./components/CandidatesTable"
import { CandidatesToolbar } from "./components/CandidatesToolbar"
import { PAGE_SIZE, filterAndSortRows, pageList, useCandidateRows, useListParams } from "./lib/candidateList"

/** Short simulated first load so the skeleton state is visible, like a real fetch. */
function useFirstLoad(ms = 350) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), ms)
    return () => window.clearTimeout(t)
  }, [ms])
  return loading
}

export default function CandidatesPage() {
  const allRows = useCandidateRows()
  const { params, update, clearFilters, hrefForPage, hasFilters } = useListParams()
  const [searchKey, setSearchKey] = useState(0)
  const loading = useFirstLoad()

  const filtered = useMemo(() => filterAndSortRows([...allRows], params), [allRows, params])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  // Clamp: a delete or a narrower filter can leave ?page= past the end.
  const page = Math.min(params.page, totalPages)
  const start = (page - 1) * PAGE_SIZE
  // Stable array: TanStack rebuilds its row model when `data` changes identity.
  const pageRows = useMemo(() => filtered.slice(start, start + PAGE_SIZE), [filtered, start])
  const candidateCount = new Set(allRows.map((r) => r.candidate.id)).size

  const handleClear = () => {
    clearFilters()
    setSearchKey((k) => k + 1)
  }

  const goTo = (p: number) => (e: MouseEvent) => {
    e.preventDefault()
    if (p < 1 || p > totalPages || p === page) return
    update({ page: p === 1 ? null : String(p) })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <PageTransition>
      <PageHeader
        title="Candidates"
        description={
          allRows.length
            ? `${pluralize(candidateCount, "candidate")} · ${pluralize(allRows.filter((r) => r.application).length, "application")}`
            : "Everyone who applied to your jobs"
        }
        actions={<AddCandidateDialog />}
      />

      {!loading && allRows.length === 0 ? (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UsersRoundIcon />
              </EmptyMedia>
              <EmptyTitle>No candidates yet</EmptyTitle>
              <EmptyDescription>Add your first candidate, or load the demo data from Settings.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <AddCandidateDialog />
            </EmptyContent>
          </Empty>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <CandidatesToolbar searchKey={searchKey} onClear={handleClear} />

          <Card className="gap-0 overflow-hidden py-0">
            {loading ? (
              <TableSkeleton />
            ) : filtered.length === 0 ? (
              <Empty className="py-16">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SearchXIcon />
                  </EmptyMedia>
                  <EmptyTitle>{params.q ? `No results for “${params.q}”` : "No candidates match these filters"}</EmptyTitle>
                  <EmptyDescription>Try another search, or clear the filters to see everyone.</EmptyDescription>
                </EmptyHeader>
                {hasFilters && (
                  <EmptyContent>
                    <Button variant="outline" onClick={handleClear}>
                      Clear filters
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            ) : (
              <CandidatesTable rows={pageRows} />
            )}
          </Card>

          {!loading && filtered.length > 0 && (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
              <p className="text-sm text-muted-foreground" aria-live="polite">
                Showing{" "}
                <span className="tabular text-foreground">
                  {start + 1}–{start + pageRows.length}
                </span>{" "}
                of <span className="tabular text-foreground">{filtered.length}</span>
              </p>
              {totalPages > 1 && (
                <Pagination className="mx-0 w-auto">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href={hrefForPage(page - 1)}
                        onClick={goTo(page - 1)}
                        aria-disabled={page === 1}
                        className={cn(page === 1 && "pointer-events-none opacity-50")}
                      />
                    </PaginationItem>
                    {pageList(page, totalPages).map((p, i) =>
                      p === "gap" ? (
                        <PaginationItem key={`gap-${i}`} className="hidden sm:list-item">
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={p} className={cn(p !== page && "hidden sm:list-item")}>
                          <PaginationLink href={hrefForPage(p)} onClick={goTo(p)} isActive={p === page} className="tabular">
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href={hrefForPage(page + 1)}
                        onClick={goTo(page + 1)}
                        aria-disabled={page === totalPages}
                        className={cn(page === totalPages && "pointer-events-none opacity-50")}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </div>
          )}
        </div>
      )}
    </PageTransition>
  )
}

function TableSkeleton() {
  return (
    <div className="flex flex-col" role="status" aria-label="Loading candidates">
      <div className="flex h-10 items-center gap-6 border-b px-4">
        {[96, 80, 48, 64, 56].map((w, i) => (
          <Skeleton key={i} className="h-3" style={{ width: w }} />
        ))}
      </div>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b px-4 py-3 last:border-0">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:max-w-56">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="hidden h-3.5 w-36 sm:block" />
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="hidden h-5 w-20 rounded-full md:block" />
        </div>
      ))}
    </div>
  )
}
