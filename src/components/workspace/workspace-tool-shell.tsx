import Link from "next/link"
import { ArrowLeft, Cloud, Crown, HardDrive, Lock } from "lucide-react"
import type { ReactNode } from "react"

import { ProGateCard } from "@/components/billing/pro-gate-card"
import { SectionHeader } from "@/components/shared/section-header"
import { buttonVariants } from "@/components/ui/button"
import { getCurrentUserAccess } from "@/lib/billing/access"
import { getSection } from "@/lib/constants/navigation"
import { getToolsBySection } from "@/lib/constants/tools"
import type { StorageMode } from "@/lib/workspace/types"
import { cn } from "@/lib/utils"

interface WorkspaceToolShellProps {
  toolId: string
  storageMode: StorageMode
  children: ReactNode
}

/**
 * Contenedor común para las 7 herramientas de My Workspace.
 * Muestra con total transparencia si el guardado actual usa Supabase (nube)
 * o almacenamiento local por usuario (mientras se ejecuta el SQL inicial).
 */
export async function WorkspaceToolShell({
  toolId,
  storageMode,
  children,
}: WorkspaceToolShellProps) {
  const section = getSection("workspace")
  const workspaceTools = getToolsBySection("workspace")
  const currentTool = workspaceTools.find((item) => item.id === toolId)
  const availableTools = workspaceTools.filter(
    (item) => item.status === "disponible"
  )
  const { hasPro } = await getCurrentUserAccess()

  if (!currentTool) {
    throw new Error(`Herramienta desconocida en My Workspace: ${toolId}`)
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
          aria-label="Herramientas disponibles en My Workspace"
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
                    ? "border-emerald-500/45 bg-emerald-500/15 text-foreground"
                    : "border-foreground/10 bg-foreground/[0.03] text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tool.name}</span>
                {tool.requiresPro &&
                  (hasPro ? (
                    <Crown className="size-3 shrink-0 text-emerald-500" />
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
      >
        {storageMode === "supabase" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Cloud className="size-3.5" />
            Sincronizado en Supabase
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-200">
            <HardDrive className="size-3.5" />
            Guardado local por usuario
          </span>
        )}
      </SectionHeader>

      {isLocked ? (
        <ProGateCard
          toolName={currentTool.name}
          sectionName={section.name}
          sectionHref={section.href}
        />
      ) : (
        <>
          {storageMode === "local" && (
            <div
              role="status"
              className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
            >
              Tus datos ya se guardan de forma persistente y privada por usuario en
              este navegador. Para sincronizarlos en la nube entre dispositivos,
              ejecuta{" "}
              <code className="font-mono font-semibold">
                supabase/workspace_schema.sql
              </code>{" "}
              en el <strong>SQL Editor</strong> de tu proyecto Supabase.
            </div>
          )}

          {children}
        </>
      )}
    </div>
  )
}
