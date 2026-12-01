import { ChevronRight, ClipboardPaste, Sparkles, UserPlus, type LucideIcon } from "lucide-react"
import { Fragment } from "react"
import { AiThinking } from "@/components/shared/ai"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const STEPS: { icon: LucideIcon; title: string; text: string; ai?: boolean }[] = [
  { icon: ClipboardPaste, title: "Paste", text: "Drop in resume text or pick a sample" },
  { icon: Sparkles, title: "Analyse", text: "Skills, contact and experience are extracted", ai: true },
  { icon: UserPlus, title: "Add", text: "Add the candidate to the best-fit job" },
]

/** Shown before the first analysis: a calm three-step explainer. */
export function StudioEmpty({ openJobs }: { openJobs: number }) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full">
        <Empty className="border border-dashed py-12">
          <EmptyHeader>
            <EmptyTitle>Your ranking will appear here</EmptyTitle>
            <EmptyDescription>
              Paste a resume and HireSense ranks it against {openJobs === 1 ? "the 1 open job" : `all ${openJobs} open jobs`} in about a second.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-2xl">
            <ol className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-start">
              {STEPS.map((step, i) => (
                <Fragment key={step.title}>
                  <li className="flex flex-1 items-center gap-3 text-left sm:flex-col sm:text-center">
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-xl ring-1",
                        step.ai ? "bg-ai-soft text-ai ring-ai/20" : "bg-muted text-foreground ring-border"
                      )}
                    >
                      <step.icon aria-hidden className="size-5" />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">
                        <span className="tabular mr-1 text-muted-foreground">{i + 1}.</span>
                        {step.title}
                      </span>
                      <span className="text-xs text-muted-foreground">{step.text}</span>
                    </span>
                  </li>
                  {i < STEPS.length - 1 && (
                    <ChevronRight aria-hidden className="mt-3.5 hidden size-4 shrink-0 text-muted-foreground sm:block" />
                  )}
                </Fragment>
              ))}
            </ol>
          </EmptyContent>
        </Empty>
      </CardContent>
    </Card>
  )
}

/** Shimmer while the simulated AI is "thinking". */
export function StudioThinking({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <AiThinking lines={3} label={label} />
        </CardHeader>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-5">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className={cn("shrink-0 rounded-full", i === 0 ? "size-20" : "size-12")} />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-12 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
