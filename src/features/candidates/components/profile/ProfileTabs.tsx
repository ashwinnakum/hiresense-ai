import { useMemo, useState } from "react"
import { toast } from "sonner"
import { CalendarIcon, FileTextIcon, HistoryIcon, NotebookPenIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { MatchRing } from "@/components/shared/MatchRing"
import { SkillChip, StageBadge } from "@/components/shared/badges"
import { StaggerItem } from "@/components/shared/misc"
import { INTERVIEW_TYPE_LABEL, SOURCE_LABEL } from "@/lib/constants"
import { formatDate, formatWhen, pluralize, timeAgo } from "@/lib/format"
import { normalizeSkill } from "@/lib/ai/skills"
import { cn } from "@/lib/utils"
import { useAppDispatch, useInterviews } from "@/state/hooks"
import type { Application, Candidate } from "@/types"
import { formatYears } from "../../lib/format"
import { appValue, type AppliedJob, type ProfileSelection } from "../../lib/profileSelection"

export function ProfileTabs({
  candidate,
  selection,
  applied,
  onSelect,
}: {
  candidate: Candidate
  selection: ProfileSelection
  applied: AppliedJob[]
  onSelect: (value: string) => void
}) {
  const application = selection.application
  return (
    <Tabs defaultValue="overview" className="gap-4">
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="resume">Resume</TabsTrigger>
        <TabsTrigger value="timeline">Timeline</TabsTrigger>
        <TabsTrigger value="notes">
          Notes
          {application && application.notes.length > 0 && (
            <span className="tabular text-xs text-muted-foreground">{application.notes.length}</span>
          )}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <OverviewPanel candidate={candidate} selection={selection} applied={applied} onSelect={onSelect} />
      </TabsContent>
      <TabsContent value="resume">
        <ResumePanel candidate={candidate} />
      </TabsContent>
      <TabsContent value="timeline">
        {application ? <TimelinePanel application={application} jobTitle={selection.job.title} /> : <NotAppliedEmpty what="timeline" />}
      </TabsContent>
      <TabsContent value="notes">
        {application ? <NotesPanel application={application} jobTitle={selection.job.title} /> : <NotAppliedEmpty what="notes" />}
      </TabsContent>
    </Tabs>
  )
}

function NotAppliedEmpty({ what }: { what: "timeline" | "notes" }) {
  return (
    <Card>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">{what === "notes" ? <NotebookPenIcon /> : <HistoryIcon />}</EmptyMedia>
          <EmptyTitle>Not applied to this job</EmptyTitle>
          <EmptyDescription>
            {what === "notes" ? "Notes" : "The timeline"} belongs to an application. Apply the candidate to this job, or
            pick one of their applications.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Card>
  )
}

function OverviewPanel({
  candidate,
  selection,
  applied,
  onSelect,
}: {
  candidate: Candidate
  selection: ProfileSelection
  applied: AppliedJob[]
  onSelect: (value: string) => void
}) {
  const interviews = useInterviews()
  const appIds = useMemo(() => new Set(applied.map((a) => a.application.id)), [applied])
  const upcoming = useMemo(
    () =>
      interviews
        .filter((i) => appIds.has(i.applicationId) && i.status === "scheduled")
        .sort((a, b) => a.at.localeCompare(b.at)),
    [interviews, appIds]
  )
  const jobTitleByApp = new Map(applied.map((a) => [a.application.id, a.job.title]))

  const matchedSet = new Set(
    [...selection.match.matched, ...selection.match.matchedNice].map((s) => normalizeSkill(s).toLowerCase())
  )
  const firstName = candidate.name.split(" ")[0]
  const summary = `${candidate.title} with ${formatYears(candidate.experienceYears).replace("Fresher", "no prior")} experience, based in ${candidate.location}${
    candidate.openToRelocate ? " and open to relocating" : ""
  }. Found via ${SOURCE_LABEL[candidate.source]}; ${firstName} has ${pluralize(applied.length, "application")}.`

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription className="text-pretty">{summary}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Skills <span className="tabular">({candidate.skills.length})</span> · teal = needed for {selection.job.title}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {candidate.skills.map((s) => (
              <SkillChip key={s} skill={s} state={matchedSet.has(normalizeSkill(s).toLowerCase()) ? "matched" : "neutral"} />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Applications</CardTitle>
          <CardDescription>Select one to see its match, timeline and notes.</CardDescription>
        </CardHeader>
        <CardContent>
          {applied.length === 0 ? (
            <p className="text-sm text-muted-foreground">Not applied to any job yet. Use the job selector to compare and apply.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {applied.map((a, i) => {
                const active = selection.kind === "application" && selection.application.id === a.application.id
                return (
                  <li key={a.application.id}>
                    <StaggerItem index={i}>
                      <button
                        type="button"
                        onClick={() => onSelect(appValue(a.application.id))}
                        aria-pressed={active}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                          active && "border-primary/40 bg-secondary/60 hover:bg-secondary/60"
                        )}
                      >
                        <MatchRing score={a.match.score} size="sm" />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium">{a.job.title}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {a.job.department} · applied {timeAgo(a.application.appliedAt)}
                          </span>
                        </div>
                        <StageBadge stage={a.application.stage} />
                      </button>
                    </StaggerItem>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {upcoming.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming interviews</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {upcoming.map((iv) => (
                <li key={iv.id} className="flex items-center gap-3 text-sm">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <CalendarIcon className="size-4" aria-hidden />
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="font-medium">{formatWhen(iv.at)}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {jobTitleByApp.get(iv.applicationId)} · {INTERVIEW_TYPE_LABEL[iv.type]} · {iv.interviewer}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ResumePanel({ candidate }: { candidate: Candidate }) {
  if (!candidate.resumeText.trim()) {
    return (
      <Card>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>No resume text</EmptyTitle>
            <EmptyDescription>This candidate was added without a resume.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </Card>
    )
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume</CardTitle>
        <CardDescription>Plain text, as submitted.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[28rem] rounded-lg border bg-muted/30">
          <pre className="p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap">{candidate.resumeText}</pre>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function TimelinePanel({ application, jobTitle }: { application: Application; jobTitle: string }) {
  const entries = [...application.timeline].reverse()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Timeline</CardTitle>
        <CardDescription>{jobTitle} · newest first</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="relative flex flex-col gap-5 before:absolute before:top-1.5 before:bottom-1.5 before:left-[5px] before:w-px before:bg-border">
          {entries.map((e, i) => (
            <li key={`${e.at}-${i}`} className="relative flex gap-4 pl-6">
              <span
                className={cn(
                  "absolute top-1.5 left-0 size-[11px] rounded-full border-2 border-card",
                  i === 0 ? "bg-primary" : "bg-muted-foreground/40"
                )}
                aria-hidden
              />
              <StaggerItem index={i} className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-medium">{e.text}</span>
                <time dateTime={e.at} className="text-xs text-muted-foreground">
                  {formatDate(e.at)} · {timeAgo(e.at)}
                </time>
              </StaggerItem>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

function NotesPanel({ application, jobTitle }: { application: Application; jobTitle: string }) {
  const dispatch = useAppDispatch()
  const [text, setText] = useState("")

  const add = (e?: { preventDefault: () => void }) => {
    e?.preventDefault()
    const value = text.trim()
    if (!value) return
    dispatch({ type: "ADD_NOTE", applicationId: application.id, text: value })
    setText("")
    toast.success("Note added")
  }

  const remove = (noteId: string) => {
    dispatch({ type: "DELETE_NOTE", applicationId: application.id, noteId })
    toast.success("Note deleted")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notes</CardTitle>
        <CardDescription>Private to your team · {jobTitle}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <form onSubmit={add} className="flex flex-col gap-2">
          <Field>
            <FieldLabel htmlFor="note-text" className="sr-only">
              New note
            </FieldLabel>
            <Textarea
              id="note-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a note, e.g. “Strong on React, weak on testing. Ask about Jest.”"
              rows={3}
              maxLength={1000}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(e)
              }}
            />
          </Field>
          <div className="flex items-center justify-between gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              <Badge variant="outline" className="tabular font-normal">⌘ Enter</Badge> to save
            </span>
            <Button type="submit" size="sm" disabled={!text.trim()} className="ml-auto">
              Add note
            </Button>
          </div>
        </form>

        {application.notes.length === 0 ? (
          <Empty className="border border-dashed p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <NotebookPenIcon />
              </EmptyMedia>
              <EmptyTitle>No notes yet</EmptyTitle>
              <EmptyDescription>Notes from screening calls and interviews show up here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {application.notes.map((note, i) => (
              <li key={note.id}>
                <StaggerItem index={i} className="group flex gap-3 rounded-lg border p-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{note.text}</p>
                    <time dateTime={note.at} className="text-xs text-muted-foreground" title={formatDate(note.at)}>
                      {timeAgo(note.at)}
                    </time>
                  </div>
                  <Button variant="ghost" size="icon-sm" aria-label="Delete note" onClick={() => remove(note.id)}>
                    <Trash2Icon />
                  </Button>
                </StaggerItem>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
