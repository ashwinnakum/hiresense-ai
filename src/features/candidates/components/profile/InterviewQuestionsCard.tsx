import { useState } from "react"
import { toast } from "sonner"
import { CopyIcon, RefreshCwIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { AiBadge } from "@/components/shared/badges"
import { AiButton, AiThinking } from "@/components/shared/ai"
import { StaggerItem } from "@/components/shared/misc"
import { generateQuestions, questionsToText, type GeneratedQuestion, type QuestionKind } from "@/lib/ai/questionGen"
import { withThinking } from "@/lib/ai/simulate"
import { cn } from "@/lib/utils"

const KIND_LABEL: Record<QuestionKind, string> = {
  gap: "Probes a gap",
  depth: "Goes deeper",
  behavioural: "Behavioural",
}

const LEVEL_LABEL = { basic: "Basic", intermediate: "Intermediate", advanced: "Advanced" } as const

/**
 * Rule-based interview questions for the selected job: 2 for missing skills,
 * 2 for matched skills, 1 behavioural. The parent keys this card by job, so
 * switching jobs starts fresh.
 */
export function InterviewQuestionsCard({
  candidateName,
  jobTitle,
  matched,
  missing,
}: {
  candidateName: string
  jobTitle: string
  matched: string[]
  missing: string[]
}) {
  const [questions, setQuestions] = useState<GeneratedQuestion[] | null>(null)
  const [pending, setPending] = useState(false)
  const [seed, setSeed] = useState(0)

  const run = async (nextSeed: number) => {
    setPending(true)
    const result = await withThinking(() => generateQuestions({ matched, missing, seed: nextSeed }), 1000)
    setSeed(nextSeed)
    setQuestions(result)
    setPending(false)
  }

  const copyAll = async () => {
    if (!questions) return
    try {
      await navigator.clipboard.writeText(questionsToText(questions, `Interview questions: ${candidateName} for ${jobTitle}`))
      toast.success("Questions copied to clipboard")
    } catch {
      toast.error("Could not copy. Your browser blocked clipboard access.")
    }
  }

  return (
    <Card className="bg-linear-to-b from-ai-soft/70 to-card ring-ai/25">
      <CardHeader>
        <CardTitle>Interview questions</CardTitle>
        <CardDescription>Based on matched and missing skills for {jobTitle}.</CardDescription>
        <CardAction>
          <AiBadge />
        </CardAction>
      </CardHeader>
      <CardContent>
        {pending ? (
          <AiThinking lines={5} label="Reading the skills gap…" />
        ) : questions ? (
          <ol className="flex flex-col gap-3" aria-label="Generated interview questions">
            {questions.map((q, i) => (
              <li key={q.id}>
                <StaggerItem index={i} className="flex gap-3 rounded-lg border bg-card p-3">
                  <span className="tabular mt-px text-sm text-ai" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex min-w-0 flex-col gap-2">
                    <p className="text-sm leading-relaxed text-pretty">{q.question}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{q.skill}</Badge>
                      <Badge variant="outline">{LEVEL_LABEL[q.level]}</Badge>
                      <Badge variant="outline" className={cn("text-muted-foreground", q.kind === "gap" && "border-dashed")}>
                        {KIND_LABEL[q.kind]}
                      </Badge>
                    </div>
                  </div>
                </StaggerItem>
              </li>
            ))}
          </ol>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">
              Get 5 questions for {candidateName.split(" ")[0]}: 2 that probe missing skills, 2 that go deeper on
              strengths, and 1 behavioural question.
            </p>
            <AiButton onClick={() => run(0)} pending={pending}>
              Generate interview questions
            </AiButton>
          </div>
        )}
      </CardContent>
      {questions && !pending && (
        <CardFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={copyAll}>
            <CopyIcon data-icon="inline-start" />
            Copy all
          </Button>
          <Button variant="ghost" onClick={() => run(seed + 1)}>
            <RefreshCwIcon data-icon="inline-start" />
            Regenerate
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
