import { NavLink, useLocation } from "react-router"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { useCandidates, useJobs } from "@/state/hooks"
import { cn } from "@/lib/utils"
import { Logo } from "./Logo"
import { NAV_AI, NAV_FOOTER, NAV_MAIN, type NavItem } from "./nav"

function NavItems({ items }: { items: NavItem[] }) {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const jobs = useJobs()
  const candidates = useCandidates()
  const counts: Record<string, number> = {
    "/jobs": jobs.filter((j) => j.status === "open").length,
    "/candidates": candidates.length,
  }

  return (
    <SidebarMenu>
      {items.map((item) => {
        const active = pathname === item.to || pathname.startsWith(`${item.to}/`)
        return (
          <SidebarMenuItem key={item.to}>
            <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
              <NavLink to={item.to} onClick={() => setOpenMobile(false)}>
                <item.icon className={cn(item.ai && "text-ai")} />
                <span>{item.title}</span>
              </NavLink>
            </SidebarMenuButton>
            {counts[item.to] !== undefined && (
              <SidebarMenuBadge className="tabular">{counts[item.to]}</SidebarMenuBadge>
            )}
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4 group-data-[collapsible=icon]:px-2">
        <div className="group-data-[collapsible=icon]:hidden">
          <Logo />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Recruiting</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavItems items={NAV_MAIN} />
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Assistant</SidebarGroupLabel>
          <SidebarGroupContent>
            <NavItems items={NAV_AI} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavItems items={NAV_FOOTER} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
