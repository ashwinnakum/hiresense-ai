import { Label, Pie, PieChart } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { SOURCE_LABEL } from "@/lib/constants"
import type { Source } from "@/types"

// Rose (chart-3) is kept for AI features, so it is not used here.
const config = {
  count: { label: "Candidates" },
  linkedin: { label: SOURCE_LABEL.linkedin, color: "var(--chart-5)" },
  naukri: { label: SOURCE_LABEL.naukri, color: "var(--chart-1)" },
  referral: { label: SOURCE_LABEL.referral, color: "var(--chart-2)" },
  website: { label: SOURCE_LABEL.website, color: "var(--chart-4)" },
} satisfies ChartConfig

export function SourceChart({ data }: { data: { source: Source; count: number; fill: string }[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-heading">Candidates by source</CardTitle>
        <CardDescription>Where your talent pool comes from</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ChartContainer config={config} className="mx-auto aspect-square h-48">
          <PieChart>
            <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="source" hideLabel />} />
            <Pie data={data} dataKey="count" nameKey="source" innerRadius={58} outerRadius={84} strokeWidth={3} paddingAngle={2}>
              <Label
                content={({ viewBox }) => {
                  if (!viewBox || !("cx" in viewBox)) return null
                  const { cx = 0, cy = 0 } = viewBox
                  return (
                    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={cx} y={cy - 4} className="tabular fill-foreground text-2xl font-semibold">
                        {total}
                      </tspan>
                      <tspan x={cx} y={cy + 18} className="fill-muted-foreground text-xs">
                        candidates
                      </tspan>
                    </text>
                  )
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {data.map((d) => (
            <li key={d.source} className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: config[d.source].color }} aria-hidden />
              <span className="truncate text-muted-foreground">{SOURCE_LABEL[d.source]}</span>
              <span className="tabular ml-auto font-medium">
                {total ? Math.round((d.count / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
