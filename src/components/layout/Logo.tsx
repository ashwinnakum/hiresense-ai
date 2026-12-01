import { cn } from "@/lib/utils"

/** Mark: two overlapping rings = a candidate meeting a job. Teal + rose (AI). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--primary)" />
      <circle cx="13" cy="16" r="6.5" fill="none" stroke="#fff" strokeWidth="2.6" />
      <circle cx="19.5" cy="16" r="6.5" fill="none" stroke="#f3c3d3" strokeWidth="2.6" />
    </svg>
  )
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-heading text-lg font-semibold tracking-tight">
        HireSense <span className="text-ai">AI</span>
      </span>
    </div>
  )
}
