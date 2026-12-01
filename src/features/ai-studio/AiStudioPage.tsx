import { UserCheck } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { AiBadge } from "@/components/shared/badges"
import { PageHeader, PageTransition } from "@/components/shared/misc"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { parseResume } from "@/lib/ai/resumeParser"
import { withThinking } from "@/lib/ai/simulate"
import { uid } from "@/state/reducer"
import { useAppDispatch, useAppState } from "@/state/hooks"
import type { Candidate, ParsedResume } from "@/types"
import { ExtractedProfileCard } from "./ExtractedProfileCard"
import { RankingList } from "./RankingList"
import { MIN_RESUME_CHARS, ResumeInputCard } from "./ResumeInputCard"
import { StudioEmpty, StudioThinking } from "./StudioStates"
import {
  STUDIO_LOCATIONS,
  avatarColorFor,
  draftFromParsed,
  draftYears,
  rankJobs,
  type DraftProfile,
} from "./studio-logic"

const THINK_MS = 1200

type Result = { parsed: ParsedResume; text: string }

export default function AiStudioPage() {
  const { jobs, candidates, applications } = useAppState()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [text, setText] = useState("")
  const [thinking, setThinking] = useState(false)
  const [stage, setStage] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [draft, setDraft] = useState<DraftProfile | null>(null)
  const timers = useRef<number[]>([])
  const run = useRef(0)

  const openJobs = useMemo(() => jobs.filter((j) => j.status === "open"), [jobs])
  const locations = useMemo(
    () => [...new Set([...STUDIO_LOCATIONS, ...jobs.map((j) => j.location), ...(draft ? [draft.location] : [])])],
    [jobs, draft]
  )
  const stageLabels = [
    "Reading resume…",
    "Extracting skills…",
    `Ranking against ${openJobs.length === 1 ? "1 open job" : `${openJobs.length} open jobs`}…`,
  ]

  // Re-rank live whenever the recruiter edits the extracted profile.
  const ranked = useMemo(() => (draft ? rankJobs(draft, jobs) : []), [draft, jobs])

  const existing = useMemo(() => {
    const email = draft?.email.trim().toLowerCase()
    if (!email) return undefined
    return candidates.find((c) => c.email.toLowerCase() === email)
  }, [candidates, draft?.email])

  const appliedJobIds = useMemo(
    () => new Set(existing ? applications.filter((a) => a.candidateId === existing.id).map((a) => a.jobId) : []),
    [applications, existing]
  )

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((t) => window.clearTimeout(t))
  }, [])

  const analyse = async () => {
    if (text.trim().length < MIN_RESUME_CHARS || thinking) return
    const thisRun = ++run.current
    const snapshot = text
    timers.current.forEach((t) => window.clearTimeout(t))
    setThinking(true)
    setStage(0)
    timers.current = [
      window.setTimeout(() => setStage(1), THINK_MS * 0.33),
      window.setTimeout(() => setStage(2), THINK_MS * 0.66),
    ]
    const parsed = await withThinking(() => parseResume(snapshot), THINK_MS)
    if (thisRun !== run.current) return // cleared or re-run meanwhile
    setResult({ parsed, text: snapshot })
    setDraft(draftFromParsed(parsed, snapshot, jobs.map((j) => j.location)))
    setThinking(false)
  }

  const clear = () => {
    run.current++
    timers.current.forEach((t) => window.clearTimeout(t))
    setText("")
    setThinking(false)
    setResult(null)
    setDraft(null)
  }

  const addToJob = (jobId: string) => {
    if (!draft || !result) return
    const job = jobs.find((j) => j.id === jobId)
    if (!job) return

    if (existing) {
      dispatch({ type: "APPLY_TO_JOB", candidateId: existing.id, jobId })
      toast.success(`${existing.name} applied to ${job.title}`, {
        description: "Linked the existing profile, no duplicate created.",
        action: { label: "View profile", onClick: () => navigate(`/candidates/${existing.id}`) },
      })
      return
    }

    const name = draft.name.trim()
    const candidate: Candidate = {
      id: uid("cand"),
      name,
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      title: ranked[0]?.job.title ?? "Candidate",
      location: draft.location || "Remote",
      openToRelocate: draft.openToRelocate,
      experienceYears: draftYears(draft),
      skills: draft.skills,
      resumeText: result.text,
      source: "website",
      avatarColor: avatarColorFor(name),
    }
    dispatch({ type: "ADD_CANDIDATE", candidate, jobId })
    toast.success(`${name} added to ${job.title}`, {
      description: "Stage: Applied. You can move them in the pipeline.",
      action: { label: "View profile", onClick: () => navigate(`/candidates/${candidate.id}`) },
    })
  }

  return (
    <PageTransition>
      <PageHeader
        title="AI Match Studio"
        description="Paste a resume. HireSense extracts the profile and ranks it against every open job."
        actions={<AiBadge label="Rule-based AI" />}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ResumeInputCard
          text={text}
          onTextChange={setText}
          onAnalyse={analyse}
          onClear={clear}
          pending={thinking}
        />

        <section aria-label="Analysis result" aria-busy={thinking} className="flex min-w-0 flex-col gap-6">
          {thinking ? (
            <StudioThinking label={stageLabels[stage]} />
          ) : result && draft ? (
            <>
              <ExtractedProfileCard parsed={result.parsed} draft={draft} locations={locations} onChange={setDraft} />
              {existing && (
                <Alert>
                  <UserCheck />
                  <AlertTitle>{existing.name} is already in your talent pool</AlertTitle>
                  <AlertDescription>
                    A candidate with {existing.email} exists. Adding to a job links that profile instead of creating a duplicate.
                  </AlertDescription>
                </Alert>
              )}
              <RankingList
                ranked={ranked}
                appliedJobIds={appliedJobIds}
                canAdd={Boolean(existing) || draft.name.trim().length > 0}
                existing={Boolean(existing)}
                onAdd={addToJob}
              />
            </>
          ) : (
            <StudioEmpty openJobs={openJobs.length} />
          )}
        </section>
      </div>
    </PageTransition>
  )
}
