import { Monitor, Moon, RotateCcw, Sun, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useTheme } from "@/components/theme-provider"
import { PageHeader, PageTransition, StaggerItem } from "@/components/shared/misc"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { STORAGE_KEY } from "@/state/AppStateContext"
import { useAppDispatch, useAppState } from "@/state/hooks"

type Theme = "light" | "dark" | "system"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { jobs, candidates, applications, interviews } = useAppState()
  const dispatch = useAppDispatch()

  const counts = [
    { label: "Jobs", value: jobs.length },
    { label: "Candidates", value: candidates.length },
    { label: "Applications", value: applications.length },
    { label: "Interviews", value: interviews.length },
  ]
  const isEmpty = counts.every((c) => c.value === 0)

  return (
    <PageTransition>
      <PageHeader title="Settings" description="Appearance and the demo data stored in this browser." />

      <div className="flex max-w-3xl flex-col gap-6">
        <StaggerItem index={0}>
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Pick a theme, or follow your system setting. Press <kbd className="tabular rounded border bg-muted px-1 text-xs">D</kbd> anywhere to toggle.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={0}
                value={theme}
                onValueChange={(v) => v && setTheme(v as Theme)}
                aria-label="Theme"
              >
                <ToggleGroupItem value="light">
                  <Sun data-icon="inline-start" />
                  Light
                </ToggleGroupItem>
                <ToggleGroupItem value="dark">
                  <Moon data-icon="inline-start" />
                  Dark
                </ToggleGroupItem>
                <ToggleGroupItem value="system">
                  <Monitor data-icon="inline-start" />
                  System
                </ToggleGroupItem>
              </ToggleGroup>
            </CardContent>
          </Card>
        </StaggerItem>

        <StaggerItem index={1}>
          <Card>
            <CardHeader>
              <CardTitle>Demo data</CardTitle>
              <CardDescription>
                Everything you add or change is saved in this browser. Reset to start fresh, or clear it to preview the empty states.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {counts.map((c) => (
                  <div key={c.label} className="flex flex-col gap-1 rounded-lg bg-muted/60 p-3">
                    <dt className="text-xs text-muted-foreground">{c.label}</dt>
                    <dd className="tabular text-xl font-semibold">{c.value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
            <CardFooter className="flex-wrap gap-2 border-t">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">
                    <RotateCcw data-icon="inline-start" />
                    Reset demo data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogMedia>
                      <RotateCcw />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Your changes are replaced with the original sample jobs, candidates and interviews.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep my data</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        dispatch({ type: "RESET_DEMO" })
                        toast.success("Demo data restored")
                      }}
                    >
                      Reset
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isEmpty}>
                    <Trash2 data-icon="inline-start" />
                    Clear all data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogMedia className="bg-destructive/10 text-destructive">
                      <Trash2 />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Clear all data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes every job, candidate, application and interview so you can see the empty states. You can bring the samples back with Reset demo data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() => {
                        dispatch({ type: "CLEAR_ALL" })
                        toast.success("All data cleared", {
                          action: { label: "Restore demo", onClick: () => dispatch({ type: "RESET_DEMO" }) },
                        })
                      }}
                    >
                      Clear everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
          </Card>
        </StaggerItem>

        <StaggerItem index={2}>
          <Card>
            <CardHeader>
              <CardTitle>About HireSense AI</CardTitle>
              <CardDescription>How this demo works</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                HireSense AI is a frontend-only demo with no server and no external AI service. The "AI" features (resume
                parsing, match scores, interview questions) are transparent, rule-based logic in{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">src/lib/ai</code>, so every
                score can be explained. All data is stored in this browser's localStorage under the key{" "}
                <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">{STORAGE_KEY}</code>.
              </p>
            </CardContent>
          </Card>
        </StaggerItem>
      </div>
    </PageTransition>
  )
}
