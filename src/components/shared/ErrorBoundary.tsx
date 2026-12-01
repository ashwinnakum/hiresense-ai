import { Component, type ErrorInfo, type ReactNode } from "react"
import { TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { STORAGE_KEY } from "@/state/AppStateContext"

interface State {
  error: Error | null
}

/** Catches render errors so one broken widget never shows a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("HireSense error:", error, info.componentStack)
  }

  private resetData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    window.location.assign("/dashboard")
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid min-h-[60svh] place-items-center p-6">
        <div className="flex max-w-md flex-col items-center gap-4 text-center">
          <TriangleAlert className="size-10 text-destructive" aria-hidden />
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-sm text-muted-foreground">
            This page hit an unexpected error. Reload to try again, or reset the demo data if the problem stays.
          </p>
          <div className="flex gap-2">
            <Button onClick={() => window.location.reload()}>Reload</Button>
            <Button variant="outline" onClick={this.resetData}>
              Reset demo data
            </Button>
          </div>
        </div>
      </div>
    )
  }
}
