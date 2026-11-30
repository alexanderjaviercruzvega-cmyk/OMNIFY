import Link from "next/link"
import { ArrowLeft, FlaskConical } from "lucide-react"
import type { ReactNode } from "react"

import { SectionHeader } from "@/components/shared/section-header"
import { buttonVariants } from "@/components/ui/button"
import { getSection } from "@/lib/constants/navigation"
import { getToolsBySection } from "@/lib/constants/tools"
import { cn } from "@/lib/utils"

interface DiscoverToolShellProps {
  toolId: string
  badgeLabel?: string
  children: ReactNode
}

/**
 * Contenedor común para las herramientas activas de Discover.
 * Identifica de forma transparente el catálogo de demostración.
 */
export function DiscoverToolShell({
  toolId,
  badgeLabel = "Catálogo de prueba · Contenido curado",
  children,
}: DiscoverToolShellProps) {
  const section = getSection("discover")
  const discoverTools = getToolsBySection("discover")
  const currentTool = discoverTools.find((item) => item.id === toolId)
  const availableTools = discoverTools.filter(
    (item) => item.status === "disponible"
  )

  if (!currentTool) {
    throw new Error(`Herramienta desconocida en Discover: ${toolId}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={section.href}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-2 gap-1.5 text-muted-foreground hover:text-foreground"
          )}
        >
          <ArrowLeft className="size-4" />
          Volver a {section.name}
        </Link>

        <nav
          aria-label="Herramientas disponibles en Discover"
          className="flex flex-wrap items-center gap-1.5"
        >
          {availableTools.map((tool) => {
            const Icon = tool.icon
            const isCurrent = tool.id === toolId
            return (
              <Link
                key={tool.id}
                href={tool.href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  isCurrent
                    ? "border-pink-500/45 bg-pink-500/15 text-foreground"
                    : "border-foreground/10 bg-foreground/[0.03] text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tool.name}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      <SectionHeader
        icon={currentTool.icon}
        title={currentTool.name}
        description={currentTool.description}
        gradient={section.gradient}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-xs font-medium text-pink-700 dark:text-pink-300">
          <FlaskConical className="size-3.5" />
          {badgeLabel}
        </span>
      </SectionHeader>

      {children}
    </div>
  )
}
