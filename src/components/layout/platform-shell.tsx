"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

import { MobileNav } from "@/components/layout/mobile-nav"
import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { AuroraBackground } from "@/components/shared/aurora-background"
import { PageTransition } from "@/components/shared/page-transition"
import { recordToolVisit } from "@/lib/workspace/history"
import type { AccountSummary } from "@/types"

/**
 * Armazón del área privada: fondo ambiental, menú lateral,
 * barra superior y contenedor de contenido.
 */
export function PlatformShell({
  children,
  account,
}: {
  children: React.ReactNode
  account: AccountSummary
}) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    recordToolVisit(account.email || "user", pathname)
  }, [account.email, pathname])

  return (
    <div className="relative flex min-h-svh">
      <AuroraBackground />

      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          account={account}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />
    </div>
  )
}
