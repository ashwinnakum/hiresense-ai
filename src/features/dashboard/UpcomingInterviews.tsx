import { ArrowRight, CalendarX2, MapPin, Phone, Video, type LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { CandidateAvatar, StaggerItem } from "@/components/shared/misc"
import { INTERVIEW_TYPE_LABEL } from "@/lib/constants"
import { formatWhen } from "@/lib/format"
import type { EnrichedApplication } from "@/state/hooks"
import type { Interview, InterviewType } from "@/types"

const TYPE_ICON: Record<InterviewType, LucideIcon> = { video: Video, onsite: MapPin, phone: Phone }

export interface UpcomingItem {
  interview: Interview
  app: EnrichedApplication
}

export function UpcomingInterviews({ items }: { items: UpcomingItem[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-heading">Upcoming interviews</CardTitle>
        <CardDescription>Your next scheduled conversations</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/interviews">
              All
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarX2 />
              </EmptyMedia>
              <EmptyTitle>No interviews scheduled</EmptyTitle>
              <EmptyDescription>Move a candidate to "Interview" to book one.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-1">
            {items.map(({ interview, app }, i) => {
              const Icon = TYPE_ICON[interview.type]
              return (
                <li key={interview.id}>
                  <StaggerItem index={i}>
                    <Link
                      to={`/candidates/${app.candidate.id}`}
                      className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <CandidateAvatar name={app.candidate.name} color={app.candidate.avatarColor} />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-medium">{app.candidate.name}</span>
                        <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                          <Icon className="size-3 shrink-0" aria-hidden />
                          <span className="truncate">
                            {INTERVIEW_TYPE_LABEL[interview.type]} · {app.job.title}
                          </span>
                        </span>
                      </div>
                      <span className="tabular shrink-0 text-right text-xs font-medium text-primary-text">
                        {formatWhen(interview.at)}
                      </span>
                    </Link>
                  </StaggerItem>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
