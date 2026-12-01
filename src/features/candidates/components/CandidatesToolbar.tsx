import { useCallback, useEffect, useRef, useState } from "react"
import { SearchIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BAND_LABEL } from "@/lib/ai/matchScore"
import { STAGES, STAGE_LABEL } from "@/lib/constants"
import { useJobs } from "@/state/hooks"
import { useListParams } from "../lib/candidateList"

const ALL = "all"

const BAND_RANGE = { strong: "80–100", good: "60–79", fair: "40–59", low: "0–39" } as const

/** Search box that writes to the URL 250ms after the user stops typing. */
function SearchInput({ initial, onCommit }: { initial: string; onCommit: (q: string) => void }) {
  const [value, setValue] = useState(initial)
  const timer = useRef<number | undefined>(undefined)

  // Follow URL changes made elsewhere (sidebar link, ⌘K, back button). Compare-during-render, no effect.
  const [seen, setSeen] = useState(initial)
  if (initial !== seen) {
    setSeen(initial)
    if (initial !== value.trim()) setValue(initial)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const change = (next: string) => {
    setValue(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (next.trim() !== initial) onCommit(next.trim())
    }, 250)
  }

  return (
    <InputGroup className="w-full sm:max-w-xs">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={value}
        onChange={(e) => change(e.target.value)}
        placeholder="Search name, email or skill"
        aria-label="Search candidates"
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Clear search"
            onClick={() => {
              window.clearTimeout(timer.current)
              setValue("")
              onCommit("")
            }}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

export function CandidatesToolbar({ searchKey, onClear }: { searchKey: number; onClear: () => void }) {
  const jobs = useJobs()
  const { params, update, hasFilters } = useListParams()
  const commitSearch = useCallback((q: string) => update({ q: q || null }), [update])

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {/* `key` remounts the input when filters are cleared, so its local text resets too. */}
      <SearchInput key={searchKey} initial={params.q} onCommit={commitSearch} />
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Select value={params.job ?? ALL} onValueChange={(v) => update({ job: v === ALL ? null : v })}>
          <SelectTrigger className="col-span-2 w-full sm:w-48" aria-label="Filter by job">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL}>All jobs</SelectItem>
              {jobs.map((job) => (
                <SelectItem key={job.id} value={job.id}>
                  {job.title}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={params.stage ?? ALL} onValueChange={(v) => update({ stage: v === ALL ? null : v })}>
          <SelectTrigger className="w-full sm:w-36" aria-label="Filter by stage">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL}>All stages</SelectItem>
              {STAGES.map((stage) => (
                <SelectItem key={stage} value={stage}>
                  {STAGE_LABEL[stage]}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={params.band ?? ALL} onValueChange={(v) => update({ band: v === ALL ? null : v })}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Filter by match score">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL}>Any score</SelectItem>
              {(Object.keys(BAND_RANGE) as (keyof typeof BAND_RANGE)[]).map((band) => (
                <SelectItem key={band} value={band}>
                  {BAND_LABEL[band]} <span className="tabular text-muted-foreground">{BAND_RANGE[band]}</span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" onClick={onClear} className="col-span-2 sm:col-span-1">
            <XIcon data-icon="inline-start" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}
