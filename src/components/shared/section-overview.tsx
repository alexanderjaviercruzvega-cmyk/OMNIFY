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
            {sectionTools.length} en preparación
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
