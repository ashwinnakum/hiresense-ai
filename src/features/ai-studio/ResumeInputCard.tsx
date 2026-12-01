import { Eraser, FileText } from "lucide-react"
import { AiButton } from "@/components/shared/ai"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { SAMPLE_RESUMES } from "@/data/sampleResumes"
import { MATCH_WEIGHTS } from "@/lib/ai/matchScore"
import { cn } from "@/lib/utils"

export const MIN_RESUME_CHARS = 40

interface ResumeInputCardProps {
  text: string
  onTextChange: (text: string) => void
  onAnalyse: () => void
  onClear: () => void
  pending: boolean
}

export function ResumeInputCard({ text, onTextChange, onAnalyse, onClear, pending }: ResumeInputCardProps) {
  const count = text.trim().length
  const tooShort = count < MIN_RESUME_CHARS

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume</CardTitle>
        <CardDescription>Paste plain text from a PDF or job portal, or try a sample.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!tooShort && !pending) onAnalyse()
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="resume-text">Paste resume text</FieldLabel>
              <Textarea
                id="resume-text"
                value={text}
                onChange={(e) => onTextChange(e.target.value)}
                placeholder={"Riya Kapadia\nSenior Frontend Engineer · Ahmedabad\nriya@example.com\n\nSkills: React, TypeScript…"}
                className="min-h-64 resize-y font-mono text-xs leading-relaxed lg:min-h-80"
                aria-describedby="resume-count"
                disabled={pending}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !tooShort && !pending) onAnalyse()
                }}
              />
              <FieldDescription id="resume-count" className="flex justify-between gap-2">
                <span>{tooShort ? `At least ${MIN_RESUME_CHARS} characters to analyse` : "Ready to analyse · ⌘/Ctrl + Enter"}</span>
                <span className="tabular shrink-0">{count.toLocaleString("en-IN")} chars</span>
              </FieldDescription>
            </Field>
          </FieldGroup>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted-foreground">Use a sample</span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_RESUMES.map((s) => (
                <Button
                  key={s.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => onTextChange(s.text)}
                >
                  <FileText data-icon="inline-start" />
                  {s.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button type="button" variant="ghost" onClick={onClear} disabled={pending || !text}>
              <Eraser data-icon="inline-start" />
              Clear
            </Button>
            <AiButton type="submit" pending={pending} disabled={tooShort}>
              {pending ? "Analysing…" : "Analyse resume"}
            </AiButton>
          </div>
        </form>
      </CardContent>
      <CardFooter className="border-t pt-4">
        <HowItWorks />
      </CardFooter>
    </Card>
  )
}

const SEGMENTS = [
  { key: "required", label: "Required skills", weight: MATCH_WEIGHTS.required, color: "bg-chart-1" },
  { key: "nice", label: "Nice-to-have", weight: MATCH_WEIGHTS.nice, color: "bg-chart-5" },
  { key: "experience", label: "Experience", weight: MATCH_WEIGHTS.experience, color: "bg-chart-4" },
  { key: "location", label: "Location", weight: MATCH_WEIGHTS.location, color: "bg-chart-3" },
] as const

/** Honest view of the score formula: four weighted parts that add up to 100. */
export function HowItWorks() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">How the match score works</span>
        <span className="text-xs text-muted-foreground">
          Rule-based and explainable: each part is scored 0–1, then weighted.
        </span>
      </div>
      <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Score weights: required skills 60, nice-to-have 15, experience 15, location 10">
        {SEGMENTS.map((s) => (
          <div key={s.key} className={cn("h-full", s.color)} style={{ flexGrow: s.weight, flexBasis: 0 }} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-4">
        {SEGMENTS.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span className={cn("size-2 shrink-0 rounded-full", s.color)} aria-hidden />
            <span className="truncate text-muted-foreground">{s.label}</span>
            <span className="tabular ml-auto font-medium sm:ml-0">{Math.round(s.weight * 100)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
