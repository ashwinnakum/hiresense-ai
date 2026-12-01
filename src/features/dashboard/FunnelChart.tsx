import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { STAGE_LABEL } from "@/lib/constants"
import type { Stage } from "@/types"

const config = {
  count: { label: "Applications", color: "var(--chart-1)" },
} satisfies ChartConfig

export function FunnelChart({ data }: { data: { stage: Stage; count: number }[] }) {
  const top = data[0]?.count ?? 0
  const hired = data[data.length - 1]?.count ?? 0
  const rows = data.map((d, i) => ({
    label: STAGE_LABEL[d.stage],
    count: d.count,
    // Later stages get a slightly lighter bar, so the funnel reads at a glance.
    opacity: 1 - i * 0.14,
  }))

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-heading">Hiring funnel</CardTitle>
        <CardDescription>
          Applications that reached each stage ·{" "}
          <span className="tabular">{top ? Math.round((hired / top) * 100) : 0}%</span> hired
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <BarChart data={rows} layout="vertical" margin={{ left: 4, right: 40 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis
              dataKey="label"
              type="category"
              tickLine={false}
              axisLine={false}
              width={76}
              tickMargin={8}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel={false} />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={6} barSize={28}>
              {rows.map((r) => (
                <Cell key={r.label} fillOpacity={r.opacity} />
              ))}
              <LabelList dataKey="count" position="right" offset={8} className="tabular fill-foreground" fontSize={12} />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
