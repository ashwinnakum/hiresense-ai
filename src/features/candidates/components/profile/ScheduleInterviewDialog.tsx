import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { addDays, format, setHours, setMinutes, startOfDay } from "date-fns"
import { CalendarPlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { INTERVIEW_TYPE_LABEL, STAGES } from "@/lib/constants"
import { formatWhen } from "@/lib/format"
import { uid } from "@/state/reducer"
import { useAppDispatch } from "@/state/hooks"
import type { Application, Candidate, InterviewType, Job } from "@/types"

const INTERVIEWERS = ["Priya Shah", "Rakesh Iyer", "Neha Kapadia", "Amit Desai"] as const

const schema = z.object({
  at: z
    .string()
    .min(1, "Pick a date and time")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), "Pick a valid date and time")
    .refine((v) => new Date(v).getTime() > Date.now(), "Pick a time in the future"),
  type: z.enum(["video", "onsite", "phone"]),
  interviewer: z.enum(INTERVIEWERS),
})
type Values = z.infer<typeof schema>

const LOCAL_FORMAT = "yyyy-MM-dd'T'HH:mm"

export function ScheduleInterviewDialog({
  candidate,
  job,
  application,
}: {
  candidate: Candidate
  job: Job
  application: Application | null
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={!application} title={application ? undefined : "Apply to this job first"}>
          <CalendarPlusIcon data-icon="inline-start" />
          Schedule interview
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule interview</DialogTitle>
          <DialogDescription>
            {candidate.name} · {job.title}
          </DialogDescription>
        </DialogHeader>
        {open && application && (
          <ScheduleForm candidate={candidate} application={application} onDone={() => setOpen(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ScheduleForm({
  candidate,
  application,
  onDone,
}: {
  candidate: Candidate
  application: Application
  onDone: () => void
}) {
  const dispatch = useAppDispatch()
  // Default: tomorrow at 11:00. Computed once when the form mounts.
  const [defaults] = useState<Values>(() => ({
    at: format(setMinutes(setHours(addDays(startOfDay(new Date()), 1), 11), 0), LOCAL_FORMAT),
    type: "video",
    interviewer: "Priya Shah",
  }))
  const [minAt] = useState(() => format(new Date(), LOCAL_FORMAT))

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })
  const { errors } = form.formState

  const onSubmit = (values: Values) => {
    const at = new Date(values.at).toISOString()
    dispatch({
      type: "ADD_INTERVIEW",
      interview: {
        id: uid("int"),
        applicationId: application.id,
        at,
        type: values.type,
        interviewer: values.interviewer,
        status: "scheduled",
      },
    })
    // Only move forward: never pull an Offer/Hired candidate back to Interview.
    if (STAGES.indexOf(application.stage) < STAGES.indexOf("interview")) {
      dispatch({ type: "MOVE_STAGE", applicationId: application.id, stage: "interview" })
    }
    toast.success(`Interview scheduled with ${candidate.name}`, {
      description: `${formatWhen(at)} · ${INTERVIEW_TYPE_LABEL[values.type]} · ${values.interviewer}`,
    })
    onDone()
  }

  return (
    <>
      <form id="schedule-interview-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.at || undefined}>
            <FieldLabel htmlFor="si-at">Date and time</FieldLabel>
            <Input id="si-at" type="datetime-local" min={minAt} className="tabular" aria-invalid={!!errors.at} {...form.register("at")} />
            <FieldError errors={[errors.at]} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="si-type">Type</FieldLabel>
                  <Select value={field.value} onValueChange={(v) => field.onChange(v as InterviewType)}>
                    <SelectTrigger id="si-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(INTERVIEW_TYPE_LABEL).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="interviewer"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="si-interviewer">Interviewer</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="si-interviewer" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {INTERVIEWERS.map((name) => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
          </div>
        </FieldGroup>
      </form>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form="schedule-interview-form">
          Schedule
        </Button>
      </DialogFooter>
    </>
  )
}
