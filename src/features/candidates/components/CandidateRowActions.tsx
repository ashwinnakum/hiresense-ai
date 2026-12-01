import { useState } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { ArrowRightLeftIcon, EllipsisIcon, Trash2Icon, UserRoundIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { STAGES, STAGE_LABEL } from "@/lib/constants"
import { useAppDispatch } from "@/state/hooks"
import type { Stage } from "@/types"
import type { CandidateRow } from "../lib/candidateList"
import { DeleteCandidateDialog } from "./DeleteCandidateDialog"

/** The ⋯ menu of a table row. Clicks never bubble to the row (which would open the profile). */
export function CandidateRowActions({ row }: { row: CandidateRow }) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { candidate, application } = row

  const moveTo = (stage: Stage) => {
    if (!application || stage === application.stage) return
    dispatch({ type: "MOVE_STAGE", applicationId: application.id, stage })
    toast.success(`${candidate.name} moved to ${STAGE_LABEL[stage]}`, {
      description: row.job?.title,
    })
  }

  return (
    // React events bubble through portals, so stop them here for the menu and the dialog.
    <div className="flex justify-end" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${candidate.name}`}>
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => navigate(`/candidates/${candidate.id}`)}>
              <UserRoundIcon />
              View profile
            </DropdownMenuItem>
            {application && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ArrowRightLeftIcon />
                  Move to stage
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup value={application.stage} onValueChange={(v) => moveTo(v as Stage)}>
                    {STAGES.map((stage) => (
                      <DropdownMenuRadioItem key={stage} value={stage}>
                        {STAGE_LABEL[stage]}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
              <Trash2Icon />
              Delete candidate
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteCandidateDialog candidate={candidate} open={confirmOpen} onOpenChange={setConfirmOpen} />
    </div>
  )
}
