import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Page title row: heading, short description and actions on the right. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/** Avatar with coloured initials (no photos in demo data). */
export function CandidateAvatar({
  name,
  color,
  className,
}: {
  name: string
  color: string
  className?: string
}) {
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarFallback className="text-xs font-semibold text-white" style={{ background: color }}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

/** Fade + slight rise for a page's content. Respects reduced motion. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-6"
    >
      {children}
    </motion.div>
  )
}

/** Staggered entrance for list items: wrap each item, pass its index. */
export function StaggerItem({ index, children, className }: { index: number; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index, 12) * 0.03, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
