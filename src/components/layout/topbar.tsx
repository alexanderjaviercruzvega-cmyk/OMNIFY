"use client"

import { Menu } from "lucide-react"

import { GlobalSearch } from "@/components/layout/global-search"
import { NotificationsMenu } from "@/components/layout/notifications-menu"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { UserMenu } from "@/components/layout/user-menu"
import { Button } from "@/components/ui/button"
import type { AccountSummary } from "@/types"

/** Barra superior: buscador global, notificaciones, tema y cuenta. */
export function Topbar({
  onOpenMobileNav,
  account,
}: {
  onOpenMobileNav: () => void
  account: AccountSummary
}) {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Abrir menú"
      >
        <Menu className="size-5" />
      </Button>

      <div className="flex flex-1 justify-center lg:justify-start">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <NotificationsMenu />
        <UserMenu account={account} />
      </div>
    </header>
  )
}
