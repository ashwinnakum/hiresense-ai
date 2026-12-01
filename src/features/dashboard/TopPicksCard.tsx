import { ArrowRight, Inbox } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { AiBadge } from "@/components/shared/badges"
import { MatchRing } from "@/components/shared/MatchRing"
import { CandidateAvatar, StaggerItem } from "@/components/shared/misc"
import type { EnrichedApplication } from "@/state/hooks"

/** Top 5 applications still in "Applied", ranked by AI match score. */
export function TopPicksCard({ picks }: { picks: EnrichedApplication[] }) {
  return (
    <Card className="h-full border-ai/25">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-heading">
          AI top picks <AiBadge />
        </CardTitle>
        <CardDescription>Call these candidates first</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/candidates">
              View all
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {picks.length === 0 ? (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyTitle>No new applicants</EmptyTitle>
              <EmptyDescription>Everyone in "Applied" has been reviewed.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ol className="flex flex-col gap-1">
            {picks.map(({ application, candidate, job, match }, i) => (
              <li key={application.id}>
                <StaggerItem index={i}>
                  <Link
                    to={`/candidates/${candidate.id}`}
                    className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-ai-soft focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span className="tabular w-4 text-xs text-muted-foreground">{i + 1}</span>
                    <CandidateAvatar name={candidate.name} color={candidate.avatarColor} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{candidate.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {job.title} ·{" "}
                        <span className="tabular">
                          {match.matched.length}/{job.requiredSkills.length}
                        </span>{" "}
                        skills
                      </span>
                    </div>
                    <MatchRing score={match.score} size="md" />
                  </Link>
                </StaggerItem>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
