import type { ReactNode } from "react"
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { ChevronsLeft, ChevronsRight, Inbox } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { STAGE_LABEL } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Stage } from "@/types"
import { STAGE_FILL } from "./stageStyle"

interface KanbanColumnProps {
  stage: Stage
  itemIds: string[]
  /** True while a dragged card is over this column (or a card inside it). */
  highlighted: boolean
  dragging: boolean
  children: ReactNode
  /** Only the Rejected column can collapse. */
  collapsible?: boolean
  collapsed?: boolean
  onToggleCollapsed?: () => void
}

export function KanbanColumn({
  stage,
  itemIds,
  highlighted,
  dragging,
  children,
  collapsible = false,
  collapsed = false,
  onToggleCollapsed,
}: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id: `column-${stage}`, data: { stage } })
  const count = itemIds.length
  const label = STAGE_LABEL[stage]

  if (collapsible && collapsed) {
    return (
      <section
        ref={setNodeRef}
        aria-label={`${label}, ${count} candidates, collapsed`}
        className={cn(
          "flex w-14 shrink-0 snap-start flex-col items-center gap-3 rounded-xl border bg-muted/40 py-3 transition-colors duration-150",
          highlighted && "border-destructive/50 bg-destructive/5"
        )}
      >
        <Button variant="ghost" size="icon-sm" aria-label={`Show ${label} column`} onClick={onToggleCollapsed}>
          <ChevronsLeft />
        </Button>
        <Badge variant="secondary" className="tabular">
          {count}
        </Badge>
        <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground [writing-mode:vertical-rl]">
          <span className={cn("size-2 rounded-full", STAGE_FILL[stage])} aria-hidden />
          {label}
        </span>
      </section>
    )
  }

  return (
    <section
      ref={setNodeRef}
      aria-label={`${label}, ${count} candidates`}
      className={cn(
        "flex w-[272px] min-w-[272px] shrink-0 snap-start flex-col rounded-xl border bg-muted/40 transition-[background-color,border-color,box-shadow] duration-150",
        !collapsible && "xl:flex-1",
        highlighted && "border-primary/50 bg-secondary ring-3 ring-primary/15"
      )}
    >
      <header className="flex items-center gap-2 px-3 pt-3 pb-2">
        <span className={cn("size-2 rounded-full", STAGE_FILL[stage])} aria-hidden />
        <h2 className="font-sans text-sm font-semibold">{label}</h2>
        <Badge variant="secondary" className="tabular bg-background">
          {count}
        </Badge>
        {collapsible && (
          <Button
            variant="ghost"
            size="icon-xs"
            className="ml-auto"
            aria-label={`Collapse ${label} column`}
            onClick={onToggleCollapsed}
          >
            <ChevronsRight />
          </Button>
        )}
      </header>

      <SortableContext id={stage} items={itemIds} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-40 flex-1 flex-col gap-2 px-2 pb-2">
          {children}
          {count === 0 && (
            <div
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground transition-colors",
                highlighted && "border-primary/60 text-primary-text",
                dragging && !highlighted && "border-muted-foreground/40"
              )}
            >
              <Inbox className="size-4" aria-hidden />
              {dragging ? "Drop here" : `No one in ${label.toLowerCase()} yet`}
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  )
}
