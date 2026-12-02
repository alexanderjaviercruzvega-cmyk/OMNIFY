import Link from "next/link"
import { ArrowLeft, Crown, KeyRound, Lock, Sparkles } from "lucide-react"
import type { ReactNode } from "react"

import { ProGateCard } from "@/components/billing/pro-gate-card"
import { SectionHeader } from "@/components/shared/section-header"
import { buttonVariants } from "@/components/ui/button"
import type { AiProviderStatus } from "@/lib/ai/provider"
import { getCurrentUserAccess } from "@/lib/billing/access"
import { getSection } from "@/lib/constants/navigation"
import { getToolsBySection } from "@/lib/constants/tools"
import { cn } from "@/lib/utils"

interface AiToolShellProps {
  toolId: string
  providerStatus: AiProviderStatus
  children: ReactNode
}

/**
 * Contenedor común para las herramientas de AI Center.
 * Muestra con total transparencia si hay un proveedor real conectado en servidor.
 */
export async function AiToolShell({
  toolId,
  providerStatus,
  children,
}: AiToolShellProps) {
  const section = getSection("ai-center")
  const aiTools = getToolsBySection("ai-center")
  const currentTool = aiTools.find((item) => item.id === toolId)
  const availableTools = aiTools.filter((item) => item.status === "disponible")
  const { hasPro } = await getCurrentUserAccess()

  if (!currentTool) {
    throw new Error(`Herramienta desconocida en AI Center: ${toolId}`)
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
          aria-label="Herramientas disponibles en AI Center"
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
                    ? "border-brand-violet/50 bg-brand-violet/15 text-foreground"
                    : "border-foreground/10 bg-foreground/[0.03] text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tool.name}</span>
                {tool.requiresPro &&
                  (hasPro ? (
                    <Crown className="size-3 shrink-0 text-brand-violet" />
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
        {providerStatus.configured ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Sparkles className="size-3.5" />
            {providerStatus.providerLabel} · {providerStatus.model}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-200">
            <KeyRound className="size-3.5" />
            Sin clave API configurada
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
          {!providerStatus.configured && (
            <div
              role="status"
              className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
            >
              La integración real de IA está lista en el servidor, pero todavía no
              se detecta una clave API. Agrega{" "}
              <code className="font-mono font-semibold">GEMINI_API_KEY</code> (puedes
              obtener una en Google AI Studio) o{" "}
              <code className="font-mono font-semibold">OPENAI_API_KEY</code> en{" "}
              <code className="font-mono">.env.local</code> y en{" "}
              <strong>Vercel → Environment Variables</strong> (sin prefijo{" "}
              <code className="font-mono">NEXT_PUBLIC_</code>) y reinicia el servidor.
              Consulta <code className="font-mono">AI_SETUP.md</code> para los pasos
              exactos.
            </div>
          )}

          {children}
        </>
      )}
    </div>
  )
}
