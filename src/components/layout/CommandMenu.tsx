import { useEffect } from "react"
import { useNavigate } from "react-router"
import { Moon, Plus, Sun, Sparkles } from "lucide-react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { useTheme } from "@/components/theme-provider"
import { useCandidates, useJobs } from "@/state/hooks"
import { ALL_NAV } from "./nav"

/** ⌘K palette: jump to any page, candidate or job, or run a quick action. */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const candidates = useCandidates()
  const jobs = useJobs()
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onOpenChange])

  const go = (to: string) => {
    onOpenChange(false)
    navigate(to)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search" description="Search candidates, jobs and pages">
      <CommandInput placeholder="Search candidates, jobs, pages…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Quick actions">
          <CommandItem onSelect={() => go("/jobs/new")}>
            <Plus />
            New job
          </CommandItem>
          <CommandItem onSelect={() => go("/ai-studio")}>
            <Sparkles className="text-ai" />
            Analyse a resume
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setTheme(theme === "dark" ? "light" : "dark")
              onOpenChange(false)
            }}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
            Toggle theme
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Pages">
          {ALL_NAV.map((n) => (
            <CommandItem key={n.to} onSelect={() => go(n.to)}>
              <n.icon />
              {n.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Jobs">
          {jobs.map((j) => (
            <CommandItem key={j.id} value={`job ${j.title} ${j.department}`} onSelect={() => go(`/jobs/${j.id}`)}>
              {j.title}
              <span className="ml-auto text-xs text-muted-foreground">{j.department}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Candidates">
          {candidates.map((c) => (
            <CommandItem
              key={c.id}
              value={`candidate ${c.name} ${c.title} ${c.skills.join(" ")}`}
              onSelect={() => go(`/candidates/${c.id}`)}
            >
              {c.name}
              <span className="ml-auto text-xs text-muted-foreground">{c.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
