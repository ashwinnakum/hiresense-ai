import { Briefcase, Check, MapPin, Trophy, UserPlus } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Link } from "react-router"
import { MatchRing } from "@/components/shared/MatchRing"
import { ScoreBadge, SkillChip } from "@/components/shared/badges"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { cn } from "@/lib/utils"
import type { RankedJob } from "./studio-logic"

interface RankingListProps {
  ranked: RankedJob[]
  /** Job ids this person is already applied to (existing candidate only). */
  appliedJobIds: Set<string>
  canAdd: boolean
  existing: boolean
  onAdd: (jobId: string) => void
}

export function RankingList({ ranked, appliedJobIds, canAdd, existing, onAdd }: RankingListProps) {
  const reduce = useReducedMotion()

  if (ranked.length === 0) {
    return (
      <Card>
        <CardContent>
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Briefcase />
              </EmptyMedia>
              <EmptyTitle>No open jobs to rank against</EmptyTitle>
              <EmptyDescription>Open a job first, then come back to match this resume.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link to="/jobs/new">Create a job</Link>
              </Button>
            </EmptyContent>
          </Empty>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ranking</CardTitle>
        <CardDescription>
          {ranked.length === 1 ? "The 1 open job" : `All ${ranked.length} open jobs`}, best fit first.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-3">
          {ranked.map((r, i) => {
            const best = i === 0
            const applied = appliedJobIds.has(r.job.id)
            return (
              <motion.li
                key={r.job.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  opacity: { duration: 0.24, delay: i * 0.06 },
                  y: { duration: 0.24, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] },
                  layout: { type: "spring", stiffness: 420, damping: 38 },
                }}
                className={cn(
                  "flex flex-col gap-4 rounded-xl border p-4 sm:flex-row",
                  best ? "border-ai/30 bg-ai-soft/40 sm:items-center" : "sm:items-start"
                )}
              >
                <div className={cn("flex shrink-0 justify-center", !best && "justify-start")}>
                  <MatchRing score={r.match.score} size={best ? "lg" : "md"} showLabel={best} />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <div className="flex flex-col gap-1">
                    {best && (
                      <Badge variant="secondary" className="w-fit gap-1 border-0 bg-ai-soft font-medium text-ai">
                        <Trophy data-icon="inline-start" />
                        Best match
                      </Badge>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Link
                        to={`/jobs/${r.job.id}`}
                        className={cn("font-medium hover:underline", best ? "text-base" : "text-sm")}
                      >
                        {r.job.title}
                      </Link>
                      {!best && <ScoreBadge band={r.match.band} />}
                    </div>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {r.job.department}
                      <span aria-hidden>·</span>
                      <MapPin aria-hidden className="size-3" />
                      {r.job.location}
                    </span>
                  </div>

                  {(r.match.matched.length > 0 || r.match.missing.length > 0) && (
                    <ul className="flex flex-wrap gap-1.5" aria-label="Required skills">
                      {r.match.matched.map((s) => (
                        <li key={s}>
                          <SkillChip skill={s} state="matched" />
                        </li>
                      ))}
                      {r.match.missing.map((s) => (
                        <li key={s}>
                          <SkillChip skill={s} state="missing" />
                        </li>
                      ))}
                    </ul>
                  )}

                  <p className="text-xs text-muted-foreground">{r.explanation}.</p>
                </div>

                <div className="flex shrink-0 sm:self-center">
                  {applied ? (
                    <Button variant="ghost" size="sm" disabled className="w-full sm:w-auto">
                      <Check data-icon="inline-start" />
                      Applied
                    </Button>
                  ) : (
                    <Button
                      variant={best ? "default" : "outline"}
                      size="sm"
                      className="w-full sm:w-auto"
                      disabled={!canAdd}
                      onClick={() => onAdd(r.job.id)}
                    >
                      <UserPlus data-icon="inline-start" />
                      {existing ? "Apply to this job" : "Add to this job"}
                    </Button>
                  )}
                </div>
              </motion.li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}
