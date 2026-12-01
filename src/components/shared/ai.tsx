import { Sparkles } from "lucide-react"
import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/** Rose button used for every AI action, with a built-in pending state. */
export function AiButton({
  pending = false,
  children,
  className,
  disabled,
  ...props
}: ComponentProps<typeof Button> & { pending?: boolean }) {
  return (
    <Button
      className={cn("bg-ai text-ai-foreground hover:bg-ai/90", className)}
      disabled={disabled || pending}
      {...props}
    >
      {pending ? <Spinner data-icon="inline-start" /> : <Sparkles data-icon="inline-start" />}
      {children}
    </Button>
  )
}

/** Shimmer block shown while the simulated AI is "thinking". */
export function AiThinking({ lines = 4, label = "Analysing…" }: { lines?: number; label?: string }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-live="polite">
      <div className="flex items-center gap-2 text-sm text-ai">
        <Sparkles className="animate-pulse" aria-hidden />
        <span>{label}</span>
      </div>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className="h-4" style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  )
}
