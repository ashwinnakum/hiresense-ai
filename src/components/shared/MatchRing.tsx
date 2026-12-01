import NumberFlow from "@number-flow/react"
import { motion, useReducedMotion } from "motion/react"
import { useEffect, useState } from "react"
import { BAND_COLOR } from "@/lib/constants"
import { BAND_LABEL, scoreBand } from "@/lib/ai/matchScore"
import { cn } from "@/lib/utils"

const SIZES = {
  sm: { box: 36, stroke: 4, text: "text-[11px]" },
  md: { box: 48, stroke: 5, text: "text-xs" },
  lg: { box: 132, stroke: 10, text: "text-3xl" },
} as const

interface MatchRingProps {
  score: number
  size?: keyof typeof SIZES
  /** Show the band label ("Strong") under the number. lg only. */
  showLabel?: boolean
  /** Set false to skip the draw-in animation (e.g. Kanban cards that remount on drag). */
  animate?: boolean
  className?: string
}

/** Signature element: circular match score that draws in and counts up. */
export function MatchRing({ score, size = "md", showLabel = false, animate = true, className }: MatchRingProps) {
  const { box, stroke, text } = SIZES[size]
  const radius = (box - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const band = scoreBand(score)
  const color = BAND_COLOR[band]
  const reduce = useReducedMotion() || !animate

  // Start from 0 so the number and ring animate in on first render.
  const [shown, setShown] = useState(reduce ? score : 0)
  useEffect(() => {
    const t = window.setTimeout(() => setShown(score), 60)
    return () => window.clearTimeout(t)
  }, [score])

  return (
    <div
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: box, height: box }}
      role="img"
      aria-label={`Match score ${score}%, ${BAND_LABEL[band]}`}
    >
      <svg width={box} height={box} className="-rotate-90">
        <circle cx={box / 2} cy={box / 2} r={radius} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <motion.circle
          cx={box / 2}
          cy={box / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduce ? circumference * (1 - score / 100) : circumference }}
          animate={{ strokeDashoffset: circumference * (1 - shown / 100) }}
          transition={{ duration: reduce ? 0 : size === "lg" ? 0.9 : 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={cn("tabular font-semibold", text)}>
          <NumberFlow value={shown} animated={!reduce} suffix={size === "sm" ? "" : "%"} />
        </span>
        {showLabel && size === "lg" && (
          <span className="mt-1.5 text-xs font-medium" style={{ color }}>
            {BAND_LABEL[band]} match
          </span>
        )}
      </div>
    </div>
  )
}
