import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { GlassPanel } from "@/components/shared/glass-panel"
import { getToolsBySection } from "@/lib/constants/tools"
import { cn } from "@/lib/utils"
import type { PlatformSection } from "@/types"

/** Tarjeta de acceso a una de las siete secciones principales. */
export function SectionCard({ section }: { section: PlatformSection }) {
  const Icon = section.icon
  const toolCount = getToolsBySection(section.id).length

  return (
    <Link href={section.href} className="group block h-full rounded-xl">
      <GlassPanel className="flex h-full flex-col gap-4 p-6 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-foreground/20 group-hover:bg-card/80">
        <div className="flex items-center justify-between">
          <span
            className={cn(
              "flex size-12 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-lg",
              section.gradient
            )}
          >
            <Icon className="size-6" />
          </span>
          <ArrowRight className="size-5 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
        </div>

        <div className="flex flex-1 flex-col gap-1.5">
          <h3 className="text-lg font-semibold">{section.name}</h3>
          <p className="text-sm text-muted-foreground">{section.description}</p>
        </div>

        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {toolCount} herramientas
        </span>
      </GlassPanel>
    </Link>
  )
}
