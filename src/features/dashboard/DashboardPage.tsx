import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import { Plus, Sparkles, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHeader, PageTransition, StaggerItem } from "@/components/shared/misc"
import { useAppDispatch, useCandidates, useEnrichedApplications, useInterviews, useJobs } from "@/state/hooks"
import { computeFunnel, computePipelineByJob, computeSources, computeStats } from "./stats"
import { StatCards } from "./StatCards"
import { FunnelChart } from "./FunnelChart"
import { SourceChart } from "./SourceChart"
import { TopPicksCard } from "./TopPicksCard"
import { UpcomingInterviews, type UpcomingItem } from "./UpcomingInterviews"
import { PipelineByJob } from "./PipelineByJob"

const RECRUITER_NAME = "Priya"

function greeting(hour: number) {
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export default function DashboardPage() {
  const jobs = useJobs()
  const candidates = useCandidates()
  const interviews = useInterviews()
  const enriched = useEnrichedApplications()
  const dispatch = useAppDispatch()

  // Fixed per visit, so numbers do not shift while the page is open.
  const [now] = useState(() => Date.now())
  // Short simulated first load, so the skeleton state is visible (plan 6.1).
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 400)
    return () => window.clearTimeout(t)
  }, [])

  const stats = useMemo(() => computeStats(jobs, enriched, interviews, now), [jobs, enriched, interviews, now])
  const funnel = useMemo(() => computeFunnel(enriched), [enriched])
  const sources = useMemo(() => computeSources(candidates), [candidates])
  const pipeline = useMemo(() => computePipelineByJob(jobs, enriched), [jobs, enriched])

  const topPicks = useMemo(
    () =>
      enriched
        .filter((e) => e.application.stage === "applied" && e.job.status === "open")
        .sort((a, b) => b.match.score - a.match.score)
        .slice(0, 5),
    [enriched]
  )

  const upcoming = useMemo<UpcomingItem[]>(() => {
    const byId = new Map(enriched.map((e) => [e.application.id, e]))
    const out: UpcomingItem[] = []
    for (const interview of interviews) {
      const app = byId.get(interview.applicationId)
      if (app && interview.status === "scheduled" && new Date(interview.at).getTime() >= now) out.push({ interview, app })
    }
    return out.sort((a, b) => a.interview.at.localeCompare(b.interview.at)).slice(0, 5)
  }, [enriched, interviews, now])

  const isEmpty = candidates.length === 0 && enriched.length === 0

  return (
    <PageTransition>
      <PageHeader
        title="Dashboard"
        description={`${greeting(new Date(now).getHours())}, ${RECRUITER_NAME} — here's your hiring today`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/jobs/new">
                <Plus data-icon="inline-start" />
                New job
              </Link>
            </Button>
            <Button className="bg-ai text-ai-foreground hover:bg-ai/90" asChild>
              <Link to="/ai-studio">
                <Sparkles data-icon="inline-start" />
                Analyse resume
              </Link>
            </Button>
          </>
        }
      />

      {loading ? (
        <DashboardSkeleton />
      ) : isEmpty ? (
        <Empty className="border border-dashed py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users />
            </EmptyMedia>
            <EmptyTitle>No candidates yet</EmptyTitle>
            <EmptyDescription>
              Load the demo data to see jobs, candidates and AI match scores in action.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => dispatch({ type: "RESET_DEMO" })}>Load demo data</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-6">
          <StatCards stats={stats} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <StaggerItem index={4} className="h-full lg:col-span-2">
              <FunnelChart data={funnel} />
            </StaggerItem>
            <StaggerItem index={5} className="h-full">
              <SourceChart data={sources} />
            </StaggerItem>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <StaggerItem index={6} className="h-full">
              <TopPicksCard picks={topPicks} />
            </StaggerItem>
            <StaggerItem index={7} className="h-full">
              <UpcomingInterviews items={upcoming} />
            </StaggerItem>
          </div>

          {pipeline.length > 0 && (
            <StaggerItem index={8}>
              <PipelineByJob rows={pipeline} />
            </StaggerItem>
          )}
        </div>
      )}
    </PageTransition>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i}>
            <CardHeader className="gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  )
}
