"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { usePreferences } from "@/components/providers/preferences-provider"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { navItems } from "@/lib/constants/navigation"
import { cn } from "@/lib/utils"

interface SidebarNavProps {
  collapsed?: boolean
  onNavigate?: () => void
}

/** Lista de navegación principal, reutilizada en escritorio y móvil. */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const pathname = usePathname()
  const { t } = usePreferences()

  function getLabel(href: string, fallback: string) {
    if (href === "/dashboard") return t.nav.dashboard
    if (href === "/pricing") return t.nav.pricing
    if (href === "/settings") return t.nav.settings
    return fallback
  }

  return (
    <nav className="flex flex-col gap-1 px-3">
      {navItems.map((item) => {
        const Icon = item.icon
        const label = getLabel(item.href, item.name)
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`)

        const linkClassName = cn(
          "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          collapsed && "justify-center px-0",
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
        )

        const indicator = isActive ? (
          <span className="absolute top-1/2 left-0 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-gradient" />
        ) : null

        if (collapsed) {
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger
                render={
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={linkClassName}
                  />
                }
              >
                {indicator}
                <Icon className="size-5 shrink-0" />
                <span className="sr-only">{label}</span>
              </TooltipTrigger>
              <TooltipContent side="right">{label}</TooltipContent>
            </Tooltip>
          )
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={linkClassName}
          >
            {indicator}
            <Icon className="size-5 shrink-0" />
            <span className="truncate">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
