/** 4.5 → "4.5 yrs", 1 → "1 yr", 0 → "Fresher" */
export function formatYears(years: number) {
  if (years <= 0) return "Fresher"
  const n = Number.isInteger(years) ? String(years) : years.toFixed(1)
  return `${n} ${years === 1 ? "yr" : "yrs"}`
}
