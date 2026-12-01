import {
  Briefcase,
  CalendarClock,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  title: string
  to: string
  icon: LucideIcon
  ai?: boolean
}

export const NAV_MAIN: NavItem[] = [
  { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { title: "Jobs", to: "/jobs", icon: Briefcase },
  { title: "Candidates", to: "/candidates", icon: Users },
  { title: "Interviews", to: "/interviews", icon: CalendarClock },
]

export const NAV_AI: NavItem[] = [{ title: "AI Match Studio", to: "/ai-studio", icon: Sparkles, ai: true }]

export const NAV_FOOTER: NavItem[] = [{ title: "Settings", to: "/settings", icon: Settings }]

export const ALL_NAV = [...NAV_MAIN, ...NAV_AI, ...NAV_FOOTER]
