import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { pluralize } from "@/lib/format"
import { useAppDispatch, useApplicationsByCandidate } from "@/state/hooks"
import type { Candidate } from "@/types"

/** Controlled confirm dialog. Deleting a candidate also removes their applications and interviews. */
export function DeleteCandidateDialog({
  candidate,
  open,
  onOpenChange,
  onDeleted,
}: {
  candidate: Candidate
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const dispatch = useAppDispatch()
  const apps = useApplicationsByCandidate(candidate.id)

  const confirm = () => {
    dispatch({ type: "DELETE_CANDIDATE", id: candidate.id })
    toast.success(`${candidate.name} deleted`)
    onDeleted?.()
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {candidate.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {apps.length > 0
              ? `This also removes ${pluralize(apps.length, "application")}, with their notes and interviews. You can't undo this.`
              : "You can't undo this."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm}>
            Delete candidate
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
