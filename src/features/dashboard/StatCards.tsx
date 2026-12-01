import NumberFlow from "@number-flow/react"
import { BriefcaseBusiness, CalendarClock, Gauge, Users, type LucideIcon } from "lucide-react"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StaggerItem } from "@/components/shared/misc"
import { pluralize } from "@/lib/format"
import type { DashboardStats } from "./stats"

interface StatItem {
  label: string
  value: number | null
  suffix?: string
  icon: LucideIcon
  context: string
}

export function StatCards({ stats }: { stats: DashboardStats }) {
  const items: StatItem[] = [
    {
      label: "Open jobs",
      value: stats.openJobs,
      icon: BriefcaseBusiness,
      context: `Across ${pluralize(stats.openDepartments, "department")}`,
    },
    {
      label: "Active candidates",
      value: stats.activeCandidates,
      icon: Users,
      context: `+${stats.newApplications7d} applied in the last 7 days`,
    },
    {
      label: "Interviews this week",
      value: stats.interviewsThisWeek,
      icon: CalendarClock,
      context: stats.interviewsToday ? `${stats.interviewsToday} today` : "None left today",
    },
    {
      label: "Avg. match score",
      value: stats.avgMatch,
      suffix: "%",
      icon: Gauge,
      context: `${stats.strongMatches} strong ${stats.strongMatches === 1 ? "match" : "matches"} (80+)`,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item, i) => (
        <StaggerItem key={item.label} index={i} className="h-full">
          <Card className="h-full">
            <CardHeader>
              <CardDescription>{item.label}</CardDescription>
              <CardAction>
                <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary-text">
                  <item.icon className="size-4" aria-hidden />
                </span>
              </CardAction>
              <CardTitle className="tabular text-3xl font-semibold tracking-tight">
                {item.value === null ? "—" : <NumberFlow value={item.value} suffix={item.suffix} />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{item.context}</p>
            </CardContent>
          </Card>
        </StaggerItem>
      ))}
    </div>
  )
}
