"use client"

import { PanelLeft } from "lucide-react"

import { SidebarNav } from "@/components/layout/sidebar-nav"
import { usePreferences } from "@/components/providers/preferences-provider"
import { BrandLogo } from "@/components/shared/brand-logo"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

/** Menú lateral de escritorio, con modo contraído. */
export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { t } = usePreferences()

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar/70 backdrop-blur-xl transition-[width] duration-300 lg:flex",
        collapsed ? "w-[4.75rem]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-sidebar-border px-4",
          collapsed && "justify-center px-0"
        )}
      >
        <BrandLogo showWordmark={!collapsed} />
      </div>

      <div className="flex-1 overflow-y-auto py-4 scrollbar-slim">
        <SidebarNav collapsed={collapsed} />
      </div>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          onClick={onToggle}
          className={cn(collapsed ? "mx-auto" : "w-full justify-start")}
          aria-label={collapsed ? t.nav.expandMenu : t.nav.collapseMenu}
        >
          <PanelLeft className="size-4" />
          {!collapsed && <span>{t.nav.collapse}</span>}
        </Button>
      </div>
    </aside>
  )
}
