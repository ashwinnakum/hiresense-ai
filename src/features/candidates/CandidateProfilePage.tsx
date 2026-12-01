import { useState } from "react"
import { Link, useParams } from "react-router"
import { ArrowLeftIcon, BriefcaseIcon, UserRoundXIcon } from "lucide-react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { PageTransition, StaggerItem } from "@/components/shared/misc"
import { useApplicationsByCandidate, useCandidate, useJobs } from "@/state/hooks"
import { useProfileSelection } from "./lib/profileSelection"
import { InterviewQuestionsCard } from "./components/profile/InterviewQuestionsCard"
import { MatchCard } from "./components/profile/MatchCard"
import { ProfileHeader } from "./components/profile/ProfileHeader"
import { ProfileTabs } from "./components/profile/ProfileTabs"

export default function CandidateProfilePage() {
  const { candidateId } = useParams()
  // Keyed by id: the route stays mounted between profiles, so this resets the job selection.
  return <ProfileView key={candidateId} candidateId={candidateId} />
}

function ProfileView({ candidateId }: { candidateId: string | undefined }) {
  const candidate = useCandidate(candidateId)
  const applications = useApplicationsByCandidate(candidateId)
  const jobs = useJobs()
  // null = default (best-scoring application).
  const [selected, setSelected] = useState<string | null>(null)
  const { applied, otherJobs, selection, value } = useProfileSelection(candidate, applications, jobs, selected)

  if (!candidate) {
    return (
      <PageTransition>
        <Card>
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UserRoundXIcon />
              </EmptyMedia>
              <EmptyTitle>Candidate not found</EmptyTitle>
              <EmptyDescription>This candidate may have been deleted, or the link is wrong.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild variant="outline">
                <Link to="/candidates">
                  <ArrowLeftIcon data-icon="inline-start" />
                  Back to candidates
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/candidates">Candidates</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">{candidate.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <ProfileHeader
        candidate={candidate}
        selection={selection}
        selectValue={value}
        applied={applied}
        otherJobs={otherJobs}
        onSelect={setSelected}
      />

      {selection ? (
        <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <StaggerItem index={0} className="lg:sticky lg:top-20">
            <MatchCard candidate={candidate} selection={selection} />
          </StaggerItem>
          <div className="flex min-w-0 flex-col gap-6">
            <StaggerItem index={1}>
              <ProfileTabs candidate={candidate} selection={selection} applied={applied} onSelect={setSelected} />
            </StaggerItem>
            <StaggerItem index={2}>
              <InterviewQuestionsCard
                // New job = fresh card, so old questions never show for the wrong job.
                key={selection.job.id}
                candidateName={candidate.name}
                jobTitle={selection.job.title}
                matched={[...selection.match.matched, ...selection.match.matchedNice]}
                missing={selection.match.missing}
              />
            </StaggerItem>
          </div>
        </div>
      ) : (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BriefcaseIcon />
              </EmptyMedia>
              <EmptyTitle>No jobs to match against</EmptyTitle>
              <EmptyDescription>Create a job first to see this candidate's match score.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link to="/jobs/new">Create a job</Link>
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      )}
    </PageTransition>
  )
}
