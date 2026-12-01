import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { UserPlusIcon } from "lucide-react"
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { SOURCE_LABEL } from "@/lib/constants"
import { normalizeSkill } from "@/lib/ai/skills"
import { uid } from "@/state/reducer"
import { useAppDispatch, useJobs } from "@/state/hooks"
import type { Candidate, Source } from "@/types"
import {
  ADD_CANDIDATE_DEFAULTS,
  NO_JOB,
  addCandidateSchema,
  pickAvatarColor,
  type AddCandidateValues,
} from "../lib/addCandidateSchema"
import { SkillsMultiSelect } from "./SkillsMultiSelect"

export function AddCandidateDialog() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlusIcon data-icon="inline-start" />
          Add candidate
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[90svh] flex-col sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add candidate</DialogTitle>
          <DialogDescription>Add a candidate and, if you like, apply them to an open job.</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so the form starts empty every time. */}
        {open && <AddCandidateForm onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function AddCandidateForm({ onDone }: { onDone: () => void }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const jobs = useJobs()
  const openJobs = jobs.filter((j) => j.status === "open")

  const form = useForm<AddCandidateValues>({
    resolver: zodResolver(addCandidateSchema),
    defaultValues: ADD_CANDIDATE_DEFAULTS,
    mode: "onTouched",
  })
  const { errors, isSubmitting } = form.formState

  const onSubmit = (values: AddCandidateValues) => {
    const candidate: Candidate = {
      id: uid("cand"),
      name: values.name,
      email: values.email.toLowerCase(),
      phone: values.phone,
      title: values.title,
      location: values.location,
      openToRelocate: values.openToRelocate,
      experienceYears: values.experienceYears,
      skills: values.skills.map(normalizeSkill),
      resumeText: values.resumeText.trim(),
      source: values.source,
      avatarColor: pickAvatarColor(values.name),
    }
    const jobId = values.jobId === NO_JOB ? undefined : values.jobId
    dispatch({ type: "ADD_CANDIDATE", candidate, jobId })
    const job = jobs.find((j) => j.id === jobId)
    toast.success(`${candidate.name} added`, {
      description: job ? `Applied to ${job.title}` : "Not applied to a job yet",
      action: { label: "View profile", onClick: () => navigate(`/candidates/${candidate.id}`) },
    })
    onDone()
  }

  return (
    <>
      <form
        id="add-candidate-form"
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 py-1"
      >
        <FieldGroup>
          <Field data-invalid={!!errors.name || undefined}>
            <FieldLabel htmlFor="ac-name">Full name</FieldLabel>
            <Input id="ac-name" autoComplete="off" placeholder="Riya Patel" aria-invalid={!!errors.name} {...form.register("name")} />
            <FieldError errors={[errors.name]} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.email || undefined}>
              <FieldLabel htmlFor="ac-email">Email</FieldLabel>
              <Input id="ac-email" type="email" placeholder="riya@example.com" aria-invalid={!!errors.email} {...form.register("email")} />
              <FieldError errors={[errors.email]} />
            </Field>
            <Field data-invalid={!!errors.phone || undefined}>
              <FieldLabel htmlFor="ac-phone">
                Phone <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <Input id="ac-phone" type="tel" inputMode="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.phone} {...form.register("phone")} />
              <FieldError errors={[errors.phone]} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.title || undefined}>
              <FieldLabel htmlFor="ac-title">Current title</FieldLabel>
              <Input id="ac-title" placeholder="Frontend Developer" aria-invalid={!!errors.title} {...form.register("title")} />
              <FieldError errors={[errors.title]} />
            </Field>
            <Field data-invalid={!!errors.location || undefined}>
              <FieldLabel htmlFor="ac-location">Location</FieldLabel>
              <Input id="ac-location" placeholder="Ahmedabad" aria-invalid={!!errors.location} {...form.register("location")} />
              <FieldError errors={[errors.location]} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.experienceYears || undefined}>
              <FieldLabel htmlFor="ac-exp">Experience (years)</FieldLabel>
              <Input
                id="ac-exp"
                type="number"
                inputMode="decimal"
                min={0}
                max={40}
                step={0.5}
                className="tabular"
                aria-invalid={!!errors.experienceYears}
                {...form.register("experienceYears", { valueAsNumber: true })}
              />
              <FieldError errors={[errors.experienceYears]} />
            </Field>
            <Controller
              control={form.control}
              name="source"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="ac-source">Source</FieldLabel>
                  <Select value={field.value} onValueChange={(v) => field.onChange(v as Source)}>
                    <SelectTrigger id="ac-source" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {Object.entries(SOURCE_LABEL).map(([value, label]) => (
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
          </div>

          <Controller
            control={form.control}
            name="skills"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="ac-skills">Skills</FieldLabel>
                <SkillsMultiSelect
                  id="ac-skills"
                  value={field.value}
                  onChange={(next) => {
                    field.onChange(next)
                    field.onBlur()
                  }}
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="jobId"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="ac-job">
                  Apply to job <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="ac-job" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value={NO_JOB}>Don't apply yet</SelectItem>
                      {openJobs.map((job) => (
                        <SelectItem key={job.id} value={job.id}>
                          {job.title}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>The match score is calculated as soon as they apply.</FieldDescription>
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="openToRelocate"
            render={({ field }) => (
              <Field orientation="horizontal" className="rounded-lg border p-3">
                <div className="flex flex-1 flex-col gap-0.5">
                  <FieldLabel htmlFor="ac-relocate">Open to relocate</FieldLabel>
                  <FieldDescription>Improves the location fit for jobs in other cities.</FieldDescription>
                </div>
                <Switch id="ac-relocate" checked={field.value} onCheckedChange={field.onChange} />
              </Field>
            )}
          />

          <Field data-invalid={!!errors.resumeText || undefined}>
            <FieldLabel htmlFor="ac-resume">
              Resume text <span className="font-normal text-muted-foreground">(optional)</span>
            </FieldLabel>
            <Textarea
              id="ac-resume"
              rows={4}
              placeholder="Paste the resume here…"
              aria-invalid={!!errors.resumeText}
              {...form.register("resumeText")}
            />
            <FieldError errors={[errors.resumeText]} />
          </Field>
        </FieldGroup>
      </form>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" form="add-candidate-form" disabled={isSubmitting}>
          Add candidate
        </Button>
      </DialogFooter>
    </>
  )
}
