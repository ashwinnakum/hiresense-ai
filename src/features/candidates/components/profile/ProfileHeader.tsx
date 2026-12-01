import { useState } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { BriefcaseIcon, EllipsisIcon, MailIcon, MapPinIcon, PhoneIcon, PlaneIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { StageBadge } from "@/components/shared/badges"
import { CandidateAvatar } from "@/components/shared/misc"
import { SOURCE_LABEL, STAGES, STAGE_LABEL } from "@/lib/constants"
import { useAppDispatch } from "@/state/hooks"
import type { Candidate, Job, Stage } from "@/types"
import { formatYears } from "../../lib/format"
import { appValue, jobValue, type AppliedJob, type ProfileSelection } from "../../lib/profileSelection"
import { DeleteCandidateDialog } from "../DeleteCandidateDialog"
import { ScheduleInterviewDialog } from "./ScheduleInterviewDialog"

export function ProfileHeader({
  candidate,
  selection,
  selectValue,
  applied,
  otherJobs,
  onSelect,
}: {
  candidate: Candidate
  selection: ProfileSelection | null
  selectValue: string | undefined
  applied: AppliedJob[]
  otherJobs: Job[]
  onSelect: (value: string) => void
}) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const application = selection?.application ?? null

  const changeStage = (stage: Stage) => {
    if (!application || !selection || stage === application.stage) return
    dispatch({ type: "MOVE_STAGE", applicationId: application.id, stage })
    toast.success(`Moved to ${STAGE_LABEL[stage]}`, { description: `${candidate.name} · ${selection.job.title}` })
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <CandidateAvatar name={candidate.name} color={candidate.avatarColor} className="size-16 [&_[data-slot=avatar-fallback]]:text-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-col gap-0.5">
              <h1 className="truncate text-2xl font-semibold tracking-tight">{candidate.name}</h1>
              <p className="text-sm text-muted-foreground">
                {candidate.title} · <span className="tabular">{formatYears(candidate.experienceYears)}</span>
              </p>
            </div>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <MapPinIcon className="size-3.5" aria-hidden />
                {candidate.location}
              </li>
              <li className="min-w-0">
                <a href={`mailto:${candidate.email}`} className="flex min-w-0 items-center gap-1.5 text-primary-text hover:underline">
                  <MailIcon className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{candidate.email}</span>
                </a>
              </li>
              {candidate.phone && (
                <li>
                  <a href={`tel:${candidate.phone.replace(/[\s-]/g, "")}`} className="tabular flex items-center gap-1.5 text-primary-text hover:underline">
                    <PhoneIcon className="size-3.5" aria-hidden />
                    {candidate.phone}
                  </a>
                </li>
              )}
              <li>
                <Badge variant="outline" className="font-normal">
                  via {SOURCE_LABEL[candidate.source]}
                </Badge>
              </li>
              {candidate.openToRelocate && (
                <li>
                  <Badge variant="secondary" className="font-normal">
                    <PlaneIcon data-icon="inline-start" />
                    Open to relocate
                  </Badge>
                </li>
              )}
            </ul>
          </div>
          <div className="flex items-center gap-2 sm:self-start">
            {selection && (
              <ScheduleInterviewDialog candidate={candidate} job={selection.job} application={application} />
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More actions">
                  <EllipsisIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>
                    <Trash2Icon />
                    Delete candidate
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <DeleteCandidateDialog
              candidate={candidate}
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              onDeleted={() => navigate("/candidates", { replace: true })}
            />
          </div>
        </div>

        {selection && (
          <>
            <Separator />
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
              <Field>
                <FieldLabel htmlFor="profile-job">
                  <BriefcaseIcon className="size-3.5 text-muted-foreground" aria-hidden />
                  Job
                </FieldLabel>
                <Select value={selectValue} onValueChange={onSelect}>
                  <SelectTrigger id="profile-job" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {applied.length > 0 && (
                      <SelectGroup>
                        <SelectLabel>Applications</SelectLabel>
                        {applied.map((a) => (
                          <SelectItem key={a.application.id} value={appValue(a.application.id)}>
                            <span className="truncate">{a.job.title}</span>
                            <span className="tabular text-muted-foreground">{a.match.score}%</span>
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    )}
                    {applied.length > 0 && otherJobs.length > 0 && <SelectSeparator />}
                    {otherJobs.length > 0 && (
                      <SelectGroup>
                        <SelectLabel>Compare with another job</SelectLabel>
                        {otherJobs.map((job) => (
                          <SelectItem key={job.id} value={jobValue(job.id)}>
                            <span className="truncate">{job.title}</span>
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    )}
                  </SelectContent>
                </Select>
              </Field>
              <Field data-disabled={!application || undefined}>
                <FieldLabel htmlFor="profile-stage">Stage</FieldLabel>
                <Select value={application?.stage ?? ""} onValueChange={(v) => changeStage(v as Stage)} disabled={!application}>
                  <SelectTrigger id="profile-stage" className="w-full">
                    <SelectValue placeholder="Not applied" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {STAGES.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          <StageBadge stage={stage} />
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
