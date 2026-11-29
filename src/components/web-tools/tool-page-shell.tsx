import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"

import { SectionHeader } from "@/components/shared/section-header"
import { buttonVariants } from "@/components/ui/button"
import { getSection } from "@/lib/constants/navigation"
import { getToolsBySection } from "@/lib/constants/tools"
import { cn } from "@/lib/utils"

interface ToolPageShellProps {
  toolId: string
  children: ReactNode
}

/**
 * Contenedor común para cada herramienta de Web Tools:
 * navegación de regreso, selector rápido entre herramientas activas y cabecera unificada.
 */
export function ToolPageShell({ toolId, children }: ToolPageShellProps) {
  const section = getSection("web-tools")
  const webTools = getToolsBySection("web-tools")
  const currentTool = webTools.find((item) => item.id === toolId)
  const availableTools = webTools.filter((item) => item.status === "disponible")

  if (!currentTool) {
    throw new Error(`Herramienta desconocida en Web Tools: ${toolId}`)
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
          aria-label="Herramientas disponibles en Web Tools"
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
                    ? "border-brand-cyan/40 bg-brand-cyan/10 text-foreground"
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
      />

      {children}
    </div>
  )
}
