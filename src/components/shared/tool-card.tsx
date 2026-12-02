import { Crown, Lock } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { GlassPanel } from "@/components/shared/glass-panel"
import { ToolAction } from "@/components/shared/tool-action"
import { cn } from "@/lib/utils"
import type { Tool } from "@/types"

/** Tarjeta de una herramienta del registro. */
export function ToolCard({
  tool,
  locked = false,
}: {
  tool: Tool
  locked?: boolean
}) {
  const available = tool.status === "disponible"
  const Icon = tool.icon

  return (
    <GlassPanel
      className={cn(
        "flex h-full flex-col gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-violet/40",
        locked && "border-brand-violet/25 bg-foreground/[0.02]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
          <Icon className="size-5 text-foreground/80" />
        </span>
        {locked ? (
          <Badge className="shrink-0 gap-1 border border-brand-violet/40 bg-brand-violet/15 text-brand-violet dark:text-violet-300">
            <Lock className="size-3" />
            PRO
          </Badge>
        ) : available && tool.requiresPro ? (
          <Badge className="shrink-0 gap-1 border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            <Crown className="size-3" />
            PRO · Activo
          </Badge>
        ) : available ? (
          <Badge className="shrink-0 border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            Disponible
          </Badge>
        ) : (
          <Badge variant="secondary" className="shrink-0">
            Próximamente
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        <h3 className="font-medium leading-snug">{tool.name}</h3>
        <p className="text-sm text-muted-foreground">{tool.description}</p>
      </div>

      <ToolAction
        name={tool.name}
        href={tool.href}
        available={available}
        locked={locked}
      />
    </GlassPanel>
  )
}
