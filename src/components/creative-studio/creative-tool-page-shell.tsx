import Link from "next/link"
import { ArrowLeft, Crown, Lock } from "lucide-react"
import type { ReactNode } from "react"

import { ProGateCard } from "@/components/billing/pro-gate-card"
import { SectionHeader } from "@/components/shared/section-header"
import { buttonVariants } from "@/components/ui/button"
import { getCurrentUserAccess } from "@/lib/billing/access"
import { getSection } from "@/lib/constants/navigation"
import { getToolsBySection } from "@/lib/constants/tools"
import { cn } from "@/lib/utils"

interface CreativeToolPageShellProps {
  toolId: string
  children: ReactNode
}

/**
 * Contenedor común para cada herramienta de Creative Studio:
 * regreso a la sección, selector rápido entre herramientas activas y cabecera unificada.
 */
export async function CreativeToolPageShell({
  toolId,
  children,
}: CreativeToolPageShellProps) {
  const section = getSection("creative-studio")
  const creativeTools = getToolsBySection("creative-studio")
  const currentTool = creativeTools.find((item) => item.id === toolId)
  const availableTools = creativeTools.filter(
    (item) => item.status === "disponible"
  )
  const { hasPro } = await getCurrentUserAccess()

  if (!currentTool) {
    throw new Error(`Herramienta desconocida en Creative Studio: ${toolId}`)
  }

  const isLocked = Boolean(currentTool.requiresPro && !hasPro)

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
          aria-label="Herramientas disponibles en Creative Studio"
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
                    ? "border-fuchsia-500/45 bg-fuchsia-500/15 text-foreground"
                    : "border-foreground/10 bg-foreground/[0.03] text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tool.name}</span>
                {tool.requiresPro &&
                  (hasPro ? (
                    <Crown className="size-3 shrink-0 text-fuchsia-500" />
                  ) : (
                    <Lock className="size-3 shrink-0 text-muted-foreground" />
                  ))}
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
      />

      {isLocked ? (
        <ProGateCard
          toolName={currentTool.name}
          sectionName={section.name}
          sectionHref={section.href}
        />
      ) : (
        children
      )}
    </div>
  )
}
