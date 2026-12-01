import type { HTMLAttributes, Ref } from "react"
import { Link } from "react-router"
import { useSortable } from "@dnd-kit/sortable"
import { ArrowRightLeft, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SkillChip } from "@/components/shared/badges"
import { MatchRing } from "@/components/shared/MatchRing"
import { CandidateAvatar } from "@/components/shared/misc"
import { STAGES, STAGE_LABEL } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { EnrichedApplication } from "@/state/hooks"
import type { Stage } from "@/types"
import { STAGE_FILL, daysSince } from "./stageStyle"

interface CardProps {
  item: EnrichedApplication
  now: number
  onMove?: (item: EnrichedApplication, stage: Stage) => void
}

/** A Kanban card that can be dragged with a pointer or the keyboard (Space, arrows, Space). */
export function KanbanCard({ item, now, onMove }: CardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useSortable({
    id: item.application.id,
    data: { stage: item.application.stage },
  })

  // No transform here: the DragOverlay shows the moving card, and cards are
  // ordered by score, so shuffling siblings during a drag would only confuse.
  return (
    <KanbanCardView
      ref={(node) => {
        setNodeRef(node)
        setActivatorNodeRef(node)
      }}
      item={item}
      now={now}
      onMove={onMove}
      className={cn(isDragging && "opacity-40")}
      aria-label={`${item.candidate.name}, ${item.match.score}% match. Press Space to move between stages.`}
      {...attributes}
      {...listeners}
    />
  )
}

type ViewProps = CardProps &
  HTMLAttributes<HTMLDivElement> & {
    ref?: Ref<HTMLDivElement>
    /** Rendered inside DragOverlay: lifted look, no interactive children. */
    overlay?: boolean
  }

export function KanbanCardView({ item, now, onMove, overlay = false, className, ref, ...rest }: ViewProps) {
  const { application, candidate, match } = item
  const days = daysSince(application.stageChangedAt, now)
  // Show skills the job asks for first, then the candidate's others.
  const matchedSet = new Set(match.matched)
  const skills = [
    ...match.matched,
    ...candidate.skills.filter((s) => !matchedSet.has(s)),
  ].slice(0, 3)

  return (
    <div
      ref={ref}
      className={cn(
        "group/card flex cursor-grab touch-manipulation flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs outline-none transition-[border-color,box-shadow,opacity] duration-150 select-none hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50",
        overlay && "scale-[1.02] cursor-grabbing border-primary/50 shadow-xl",
        className
      )}
      {...rest}
    >
      <div className="flex items-start gap-3">
        <CandidateAvatar name={candidate.name} color={candidate.avatarColor} className="size-8" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {overlay ? (
            <span className="truncate text-sm font-medium">{candidate.name}</span>
          ) : (
            <Link
              to={`/candidates/${candidate.id}`}
              className="truncate rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {candidate.name}
            </Link>
          )}
          <span className="truncate text-xs text-muted-foreground">{candidate.title}</span>
        </div>
        <MatchRing score={match.score} size="sm" animate={false} />
      </div>

      {skills.length > 0 && (
        <ul className="flex flex-wrap gap-1" aria-label="Top skills">
          {skills.map((s) => (
            <li key={s}>
              <SkillChip skill={s} state={matchedSet.has(s) ? "matched" : "neutral"} />
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden />
          {days === 0 ? "Moved today" : `${days} ${days === 1 ? "day" : "days"} in stage`}
        </span>
        {!overlay && onMove && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={`Move ${candidate.name} to another stage`}
                className="opacity-70 group-hover/card:opacity-100"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <ArrowRightLeft />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44" onPointerDown={(e) => e.stopPropagation()}>
              <DropdownMenuLabel>Move to…</DropdownMenuLabel>
              <DropdownMenuGroup>
                {STAGES.filter((s) => s !== application.stage).map((s) => (
                  <DropdownMenuItem key={s} onSelect={() => onMove(item, s)}>
                    <span className={cn("size-2 rounded-full", STAGE_FILL[s])} aria-hidden />
                    {STAGE_LABEL[s]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  )
}
