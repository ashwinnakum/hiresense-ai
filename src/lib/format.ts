import { formatDistanceToNowStrict, format, isToday, isTomorrow, isYesterday } from "date-fns"

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 })

/** ₹12,00,000 */
export const formatINR = (n: number) => inr.format(n)

/** ₹12L – ₹22L */
export function formatSalaryRange(min: number, max: number) {
  const lakh = (n: number) => `₹${compact.format(n / 100000)}L`
  return `${lakh(min)} – ${lakh(max)}`
}

/** "3 days ago" */
export const timeAgo = (iso: string) => `${formatDistanceToNowStrict(new Date(iso))} ago`

/** "12 Dec 2026" */
export const formatDate = (iso: string) => format(new Date(iso), "d MMM yyyy")

/** "Today, 11:00" / "Tomorrow, 14:30" / "Fri 18 Dec, 10:00" */
export function formatWhen(iso: string) {
  const d = new Date(iso)
  const time = format(d, "HH:mm")
  if (isToday(d)) return `Today, ${time}`
  if (isTomorrow(d)) return `Tomorrow, ${time}`
  if (isYesterday(d)) return `Yesterday, ${time}`
  return `${format(d, "EEE d MMM")}, ${time}`
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

export const pluralize = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
