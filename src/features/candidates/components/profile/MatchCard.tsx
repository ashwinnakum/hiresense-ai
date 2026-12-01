import { toast } from "sonner"
import { CircleAlertIcon, CircleCheckIcon, EyeIcon, SendIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { MatchRing } from "@/components/shared/MatchRing"
import { SkillChip } from "@/components/shared/badges"
import { MATCH_WEIGHTS } from "@/lib/ai/matchScore"
import { useAppDispatch } from "@/state/hooks"
import type { Candidate } from "@/types"
import type { ProfileSelection } from "../../lib/profileSelection"
import { formatYears } from "../../lib/format"

export function MatchCard({ candidate, selection }: { candidate: Candidate; selection: ProfileSelection }) {
  const dispatch = useAppDispatch()
  const { job, match } = selection
  const isCompare = selection.kind === "compare"

  const rows = [
    {
      label: "Required skills",
      value: match.breakdown.required,
      weight: MATCH_WEIGHTS.required,
      detail: `${match.matched.length} of ${job.requiredSkills.length}`,
    },
    {
      label: "Nice-to-have",
      value: match.breakdown.nice,
      weight: MATCH_WEIGHTS.nice,
      detail: job.niceToHaveSkills.length ? `${match.matchedNice.length} of ${job.niceToHaveSkills.length}` : "none listed",
    },
    {
      label: "Experience",
      value: match.breakdown.experience,
      weight: MATCH_WEIGHTS.experience,
      detail: `${formatYears(candidate.experienceYears)} · needs ${job.expMin}–${job.expMax}`,
    },
    {
      label: "Location",
      value: match.breakdown.location,
      weight: MATCH_WEIGHTS.location,
      detail: job.type === "remote" || job.location.toLowerCase() === "remote" ? "Remote role" : `${candidate.location} → ${job.location}`,
    },
  ]

  const apply = () => {
    dispatch({ type: "APPLY_TO_JOB", candidateId: candidate.id, jobId: job.id })
    toast.success(`${candidate.name} applied to ${job.title}`)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Match score</CardTitle>
        <CardDescription className="truncate">{job.title}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {isCompare && (
          <Alert>
            <EyeIcon />
            <AlertTitle>Preview only</AlertTitle>
            <AlertDescription>Not applied to this job. The score is calculated live and nothing is saved.</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-center">
          <MatchRing key={job.id} score={match.score} size="lg" showLabel />
        </div>

        <ul className="flex flex-col gap-4" aria-label="Score breakdown">
          {rows.map((row) => (
            <li key={row.label} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">
                  {row.label}{" "}
                  <span className="tabular text-xs font-normal text-muted-foreground">×{row.weight.toFixed(2)}</span>
                </span>
                <span className="tabular">{row.value}%</span>
              </div>
              <Progress value={row.value} aria-label={`${row.label} ${row.value}%`} />
              <span className="truncate text-xs text-muted-foreground">{row.detail}</span>
            </li>
          ))}
        </ul>

        <Separator />

        <section className="flex flex-col gap-2" aria-labelledby="matched-skills">
          <h3 id="matched-skills" className="flex items-center gap-1.5 text-sm font-medium">
            <CircleCheckIcon className="size-4 text-primary-text" aria-hidden />
            Matched skills
            <span className="tabular text-xs text-muted-foreground">{match.matched.length + match.matchedNice.length}</span>
          </h3>
          {match.matched.length + match.matchedNice.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {[...match.matched, ...match.matchedNice].map((s) => (
                <SkillChip key={s} skill={s} state="matched" />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">None of the job's skills yet.</p>
          )}
        </section>

        <section className="flex flex-col gap-2" aria-labelledby="missing-skills">
          <h3 id="missing-skills" className="flex items-center gap-1.5 text-sm font-medium">
            <CircleAlertIcon className="size-4 text-warning" aria-hidden />
            Missing required skills
            <span className="tabular text-xs text-muted-foreground">{match.missing.length}</span>
          </h3>
          {match.missing.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {match.missing.map((s) => (
                <SkillChip key={s} skill={s} state="missing" />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Covers every required skill.</p>
          )}
        </section>
      </CardContent>
      {isCompare && (
        <CardFooter>
          <Button className="w-full" onClick={apply}>
            <SendIcon data-icon="inline-start" />
            Apply to this job
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
