import { SectionHeader } from "@/components/shared/section-header"
import { ToolCard } from "@/components/shared/tool-card"
import { getSection } from "@/lib/constants/navigation"
import { getToolsBySection } from "@/lib/constants/tools"
import type { SectionId } from "@/types"

/**
 * Vista índice de una sección: cabecera + cuadrícula de sus herramientas.
 * Reutilizada por las siete páginas de sección para mantener el mismo sistema visual.
 */
export function SectionOverview({ id }: { id: SectionId }) {
  const section = getSection(id)
  const sectionTools = getToolsBySection(id)
  const availableCount = sectionTools.filter(
    (tool) => tool.status === "disponible"
  ).length
  const upcomingCount = sectionTools.length - availableCount

  const summaryParts: string[] = []
  if (availableCount > 0) {
    summaryParts.push(
      `${availableCount} ${availableCount === 1 ? "disponible" : "disponibles"}`
    )
  }
  if (upcomingCount > 0) {
    summaryParts.push(`${upcomingCount} en preparación`)
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        icon={section.icon}
        title={section.name}
        description={section.description}
        gradient={section.gradient}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Herramientas
          </h2>
          <span className="text-xs text-muted-foreground">
            {summaryParts.join(" · ")}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sectionTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>
    </div>
  )
}
