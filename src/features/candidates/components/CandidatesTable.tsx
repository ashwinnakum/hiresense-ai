import { Link, useNavigate } from "react-router"
import { motion, useReducedMotion } from "motion/react"
import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MatchRing } from "@/components/shared/MatchRing"
import { StageBadge } from "@/components/shared/badges"
import { CandidateAvatar } from "@/components/shared/misc"
import { SOURCE_LABEL } from "@/lib/constants"
import { formatDate, timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useListParams, type CandidateRow, type SortKey } from "../lib/candidateList"
import { CandidateRowActions } from "./CandidateRowActions"
import { formatYears } from "../lib/format"

interface ColMeta {
  /** Applied to both the header and the cells (e.g. hide on small screens). */
  className?: string
  sortKey?: SortKey
}

const features = tableFeatures({ columnMeta: {} as ColMeta })
const helper = createColumnHelper<typeof features, CandidateRow>()

function SortableHeader({ label, sortKey, align = "start" }: { label: string; sortKey: SortKey; align?: "start" | "end" }) {
  const { params, toggleSort } = useListParams()
  const active = params.sort.key === sortKey
  const Icon = !active ? ArrowUpDownIcon : params.sort.dir === "asc" ? ArrowUpIcon : ArrowDownIcon
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => toggleSort(sortKey)}
      className={cn("-mx-2.5 text-muted-foreground", active && "text-foreground", align === "end" && "ml-auto")}
    >
      {label}
      <Icon data-icon="inline-end" className={cn(!active && "opacity-40")} />
    </Button>
  )
}

const columns = helper.columns([
  helper.display({
    id: "candidate",
    header: () => <SortableHeader label="Candidate" sortKey="candidate" />,
    meta: { sortKey: "candidate", className: "min-w-56 max-w-72" },
    cell: ({ row }) => {
      const c = row.original.candidate
      return (
        <div className="flex min-w-0 items-center gap-3">
          <CandidateAvatar name={c.name} color={c.avatarColor} />
          <div className="flex min-w-0 flex-col">
            <Link
              to={`/candidates/${c.id}`}
              onClick={(e) => e.stopPropagation()}
              className="truncate font-medium hover:underline focus-visible:underline focus-visible:outline-none"
            >
              {c.name}
            </Link>
            <span className="truncate text-xs text-muted-foreground">{c.email}</span>
          </div>
        </div>
      )
    },
  }),
  helper.display({
    id: "job",
    header: () => <SortableHeader label="Applied for" sortKey="job" />,
    meta: { sortKey: "job", className: "min-w-44 max-w-60" },
    cell: ({ row }) =>
      row.original.job ? (
        <div className="flex min-w-0 flex-col">
          <span className="truncate">{row.original.job.title}</span>
          <span className="truncate text-xs text-muted-foreground">{row.original.job.department}</span>
        </div>
      ) : (
        <span className="text-muted-foreground">Not applied</span>
      ),
  }),
  helper.display({
    id: "score",
    header: () => <SortableHeader label="Match" sortKey="score" />,
    meta: { sortKey: "score" },
    cell: ({ row }) =>
      row.original.match ? (
        <MatchRing score={row.original.match.score} size="md" />
      ) : (
        <span className="text-muted-foreground" aria-label="No match score">—</span>
      ),
  }),
  helper.display({
    id: "experience",
    header: () => <SortableHeader label="Experience" sortKey="experience" />,
    meta: { sortKey: "experience", className: "hidden md:table-cell" },
    cell: ({ row }) => <span className="tabular text-sm">{formatYears(row.original.candidate.experienceYears)}</span>,
  }),
  helper.display({
    id: "stage",
    header: () => <SortableHeader label="Stage" sortKey="stage" />,
    meta: { sortKey: "stage" },
    cell: ({ row }) =>
      row.original.application ? <StageBadge stage={row.original.application.stage} /> : <span className="text-muted-foreground">—</span>,
  }),
  helper.display({
    id: "source",
    header: () => <SortableHeader label="Source" sortKey="source" />,
    meta: { sortKey: "source", className: "hidden lg:table-cell" },
    cell: ({ row }) => <span className="text-muted-foreground">{SOURCE_LABEL[row.original.candidate.source]}</span>,
  }),
  helper.display({
    id: "applied",
    header: () => <SortableHeader label="Applied" sortKey="applied" />,
    meta: { sortKey: "applied", className: "hidden md:table-cell" },
    cell: ({ row }) => {
      const at = row.original.application?.appliedAt
      return at ? (
        <time dateTime={at} title={formatDate(at)} className="whitespace-nowrap text-muted-foreground">
          {timeAgo(at)}
        </time>
      ) : (
        <span className="text-muted-foreground">—</span>
      )
    },
  }),
  helper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    meta: { className: "w-12" },
    cell: ({ row }) => <CandidateRowActions row={row.original} />,
  }),
])

const getRowId = (row: CandidateRow) => row.id

/** Renders one page of rows. Filtering, sorting and paging happen in the page (URL state). */
export function CandidatesTable({ rows }: { rows: CandidateRow[] }) {
  const navigate = useNavigate()
  const { params } = useListParams()
  const table = useTable({ features, columns, data: rows, getRowId })
  const reduce = useReducedMotion()

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id} className="hover:bg-transparent">
            {group.headers.map((header) => {
              const meta = header.column.columnDef.meta
              const sorted = meta?.sortKey && params.sort.key === meta.sortKey
              return (
                <TableHead
                  key={header.id}
                  className={cn("first:pl-4 last:pr-4", meta?.className)}
                  aria-sort={sorted ? (params.sort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </TableHead>
              )
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row, i) => (
          // Same styles as <TableRow>, as a motion row so rows stagger in (30ms apart).
          <motion.tr
            key={row.id}
            data-slot="table-row"
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: i * 0.03, ease: "easeOut" }}
            className="cursor-pointer border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50"
            onClick={() => navigate(`/candidates/${row.original.candidate.id}`)}
          >
            {row.getAllCells().map((cell) => (
              <TableCell key={cell.id} className={cn("py-2.5 first:pl-4 last:pr-4", cell.column.columnDef.meta?.className)}>
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </motion.tr>
        ))}
      </TableBody>
    </Table>
  )
}
