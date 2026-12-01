import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link, useLocation, useNavigate, useParams } from "react-router"
import { SearchX } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AiButton, AiThinking } from "@/components/shared/ai"
import { PageHeader, PageTransition } from "@/components/shared/misc"
import { useAppDispatch, useJob } from "@/state/hooks"
import { uid } from "@/state/reducer"
import { DEPARTMENTS, JOB_STATUS_LABEL, JOB_TYPE_LABEL } from "@/lib/constants"
import { formatINR } from "@/lib/format"
import { generateJobDescription } from "@/lib/ai/jdGenerator"
import { withThinking } from "@/lib/ai/simulate"
import type { Job, JobStatus, JobType } from "@/types"
import { EMPTY_JOB, jobSchema, toFormValues, type JobFormValues } from "./jobSchema"
import { SkillPicker } from "./SkillPicker"

const JOB_TYPES = Object.keys(JOB_TYPE_LABEL) as JobType[]
const JOB_STATUSES = Object.keys(JOB_STATUS_LABEL) as JobStatus[]

export default function JobFormPage() {
  const { jobId } = useParams()
  const job = useJob(jobId)

  if (jobId && !job) {
    return (
      <PageTransition>
        <Empty className="min-h-[60svh]">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>Job not found</EmptyTitle>
            <EmptyDescription>This job may have been deleted. Pick another one from the jobs list.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/jobs">Back to jobs</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </PageTransition>
    )
  }

  // The key resets the form when moving between "new" and "edit".
  return <JobForm key={jobId ?? "new"} job={job} />
}

function JobForm({ job }: { job?: Job }) {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const [generating, setGenerating] = useState(false)
  const isEdit = Boolean(job)

  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobSchema),
    defaultValues: job ? toFormValues(job) : EMPTY_JOB,
    mode: "onTouched",
  })
  const { register, control, handleSubmit, setValue, formState } = form
  const { errors, isSubmitting } = formState

  const [title, requiredSkills, niceToHaveSkills, salaryMin, salaryMax] = useWatch({
    control,
    name: ["title", "requiredSkills", "niceToHaveSkills", "salaryMin", "salaryMax"],
  })
  const canGenerate = title.trim().length >= 3 && requiredSkills.length > 0

  const goBack = () => (location.key === "default" ? navigate("/jobs") : navigate(-1))

  async function generate() {
    setGenerating(true)
    try {
      const text = await withThinking(() => generateJobDescription(form.getValues()), 900)
      setValue("description", text, { shouldValidate: true, shouldDirty: true })
      toast.success("Description generated", { description: "Review it and adjust anything specific to your team." })
    } finally {
      setGenerating(false)
    }
  }

  function onSubmit(values: JobFormValues) {
    if (job) {
      dispatch({ type: "UPDATE_JOB", job: { ...job, ...values } })
      toast.success(`Saved changes to ${values.title}`)
      navigate(`/jobs/${job.id}`)
    } else {
      const created: Job = { ...values, id: uid("job"), createdAt: new Date().toISOString() }
      dispatch({ type: "ADD_JOB", job: created })
      toast.success(`Created ${values.title}`, {
        description:
          values.status === "open" ? "It is open for applications." : `Saved as ${JOB_STATUS_LABEL[values.status].toLowerCase()}.`,
      })
      navigate(`/jobs/${created.id}`)
    }
  }

  const salaryHint = (n: number) => (Number.isFinite(n) && n > 0 ? formatINR(n) : "Yearly CTC in rupees")

  return (
    <PageTransition>
      <PageHeader
        title={isEdit ? "Edit job" : "New job"}
        description={isEdit ? `Update the details for ${job?.title}.` : "Describe the role. Match scores use these skills and ranges."}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto w-full max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">Job details</CardTitle>
            <CardDescription>Fields marked with * are required.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={!!errors.title || undefined}>
                <FieldLabel htmlFor="title">Job title *</FieldLabel>
                <Input
                  id="title"
                  placeholder="e.g. Senior React Developer"
                  autoComplete="off"
                  aria-invalid={!!errors.title || undefined}
                  {...register("title")}
                />
                <FieldError errors={[errors.title]} />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Controller
                  control={control}
                  name="department"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid || undefined}>
                      <FieldLabel htmlFor="department">Department *</FieldLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="department" className="w-full" aria-invalid={fieldState.invalid || undefined} onBlur={field.onBlur}>
                          <SelectValue placeholder="Choose a department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {DEPARTMENTS.map((d) => (
                              <SelectItem key={d} value={d}>
                                {d}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="type">Job type *</FieldLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="type" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {JOB_TYPES.map((t) => (
                              <SelectItem key={t} value={t}>
                                {JOB_TYPE_LABEL[t]}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />
              </div>

              <Field data-invalid={!!errors.location || undefined}>
                <FieldLabel htmlFor="location">Location *</FieldLabel>
                <Input
                  id="location"
                  placeholder="e.g. Bengaluru, or Remote"
                  aria-invalid={!!errors.location || undefined}
                  {...register("location")}
                />
                <FieldError errors={[errors.location]} />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field data-invalid={!!errors.expMin || undefined}>
                  <FieldLabel htmlFor="expMin">Min experience *</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="expMin"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      className="tabular"
                      aria-invalid={!!errors.expMin || undefined}
                      {...register("expMin", { valueAsNumber: true })}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>years</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={[errors.expMin]} />
                </Field>
                <Field data-invalid={!!errors.expMax || undefined}>
                  <FieldLabel htmlFor="expMax">Max experience *</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="expMax"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      className="tabular"
                      aria-invalid={!!errors.expMax || undefined}
                      {...register("expMax", { valueAsNumber: true, deps: ["expMin"] })}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>years</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={[errors.expMax]} />
                </Field>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field data-invalid={!!errors.salaryMin || undefined}>
                  <FieldLabel htmlFor="salaryMin">Min salary *</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>
                      <InputGroupText>₹</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="salaryMin"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={50000}
                      className="tabular"
                      aria-invalid={!!errors.salaryMin || undefined}
                      {...register("salaryMin", { valueAsNumber: true })}
                    />
                  </InputGroup>
                  {errors.salaryMin ? (
                    <FieldError errors={[errors.salaryMin]} />
                  ) : (
                    <FieldDescription className="tabular">{salaryHint(salaryMin)}</FieldDescription>
                  )}
                </Field>
                <Field data-invalid={!!errors.salaryMax || undefined}>
                  <FieldLabel htmlFor="salaryMax">Max salary *</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon>
                      <InputGroupText>₹</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="salaryMax"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={50000}
                      className="tabular"
                      aria-invalid={!!errors.salaryMax || undefined}
                      {...register("salaryMax", { valueAsNumber: true, deps: ["salaryMin"] })}
                    />
                  </InputGroup>
                  {errors.salaryMax ? (
                    <FieldError errors={[errors.salaryMax]} />
                  ) : (
                    <FieldDescription className="tabular">{salaryHint(salaryMax)}</FieldDescription>
                  )}
                </Field>
              </div>

              <FieldSeparator />

              <Controller
                control={control}
                name="requiredSkills"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid || undefined}>
                    <FieldLabel htmlFor="requiredSkills">Required skills *</FieldLabel>
                    <SkillPicker
                      id="requiredSkills"
                      value={field.value}
                      onChange={(next) => {
                        field.onChange(next)
                        field.onBlur()
                      }}
                      exclude={niceToHaveSkills}
                      placeholder="Pick at least 2 skills"
                      invalid={fieldState.invalid}
                      describedBy="requiredSkills-help"
                    />
                    {fieldState.error ? (
                      <FieldError id="requiredSkills-help" errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription id="requiredSkills-help">These carry 60% of the match score.</FieldDescription>
                    )}
                  </Field>
                )}
              />

              <Controller
                control={control}
                name="niceToHaveSkills"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="niceToHaveSkills">Nice-to-have skills</FieldLabel>
                    <SkillPicker
                      id="niceToHaveSkills"
                      value={field.value}
                      onChange={field.onChange}
                      exclude={requiredSkills}
                      placeholder="Optional bonus skills"
                      describedBy="niceToHaveSkills-help"
                    />
                    <FieldDescription id="niceToHaveSkills-help">Optional. A small bonus in the match score.</FieldDescription>
                  </Field>
                )}
              />

              <FieldSeparator />

              <Field data-invalid={!!errors.description || undefined}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldLabel htmlFor="description">Description *</FieldLabel>
                  <AiButton
                    type="button"
                    size="sm"
                    pending={generating}
                    disabled={!canGenerate}
                    onClick={generate}
                    title={canGenerate ? undefined : "Add a title and at least one required skill first"}
                  >
                    {generating ? "Writing…" : "Generate description"}
                  </AiButton>
                </div>
                {generating ? (
                  <div className="min-h-48 rounded-lg border border-dashed border-ai/40 bg-ai-soft/40 p-4">
                    <AiThinking lines={6} label="Writing a description from your title and skills…" />
                  </div>
                ) : (
                  <Textarea
                    id="description"
                    rows={10}
                    className="min-h-48"
                    placeholder="What the role is about, what the person will do, and what you are looking for."
                    aria-invalid={!!errors.description || undefined}
                    aria-describedby="description-help"
                    {...register("description")}
                  />
                )}
                {errors.description ? (
                  <FieldError id="description-help" errors={[errors.description]} />
                ) : (
                  <FieldDescription id="description-help">
                    {canGenerate
                      ? "Tip: Generate writes a first draft from the fields above."
                      : "Add a title and one required skill to unlock Generate."}
                  </FieldDescription>
                )}
              </Field>

              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Field>
                    <FieldLabel id="status-label">Status</FieldLabel>
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      aria-labelledby="status-label"
                      value={field.value}
                      onValueChange={(v) => v && field.onChange(v as JobStatus)}
                    >
                      {JOB_STATUSES.map((s) => (
                        <ToggleGroupItem key={s} value={s} className="px-4">
                          {JOB_STATUS_LABEL[s]}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  </Field>
                )}
              />
            </FieldGroup>
          </CardContent>
          <CardFooter className="flex-col-reverse gap-2 border-t sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={goBack}>
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting || generating}>
              {isEdit ? "Save changes" : "Create job"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </PageTransition>
  )
}
