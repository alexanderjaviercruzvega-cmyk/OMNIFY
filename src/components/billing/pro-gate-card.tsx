import Link from "next/link"
import { ArrowLeft, Crown, Lock, Sparkles } from "lucide-react"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ProGateCardProps {
  toolName: string
  sectionName: string
  sectionHref: string
}

export function ProGateCard({
  toolName,
  sectionName,
  sectionHref,
}: ProGateCardProps) {
  return (
    <GlassPanel className="relative overflow-hidden border-brand-violet/35 p-8 text-center sm:p-12">
      <div className="pointer-events-none absolute -top-24 left-1/2 size-64 -translate-x-1/2 rounded-full bg-brand-violet/20 blur-3xl" />

      <div className="relative mx-auto max-w-lg space-y-5">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-violet/15 ring-1 ring-brand-violet/40">
          <Lock className="size-6 text-brand-violet dark:text-violet-300" />
        </div>

        <div className="space-y-2">
          <Badge className="gap-1 bg-brand-violet text-white">
            <Crown className="size-3" />
            Herramienta exclusiva PRO
          </Badge>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            {toolName} requiere suscripción activa
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Tu cuenta está actualmente en el plan <strong>Gratis</strong>.
            Activa <strong>OMNIFY Pro</strong> o{" "}
            <strong>Equipos &amp; Campus</strong> desde el simulador de pagos
            (sin cobro real) para desbloquear esta herramienta al instante.
          </p>
        </div>

        <div className="rounded-xl border border-foreground/10 bg-foreground/[0.03] p-4 text-left text-xs text-muted-foreground">
          <p className="mb-2 font-medium text-foreground">
            Al activar Pro desbloqueas inmediatamente:
          </p>
          <ul className="space-y-1.5">
            <li className="flex items-center gap-2">
              <Sparkles className="size-3.5 shrink-0 text-brand-violet" />
              <span>
                <strong>AI Center:</strong> Generador de ideas, Analizador de
                información y Asistente de programación
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="size-3.5 shrink-0 text-fuchsia-500" />
              <span>
                <strong>Creative Studio:</strong> Creador de banners, Miniaturas
                HD y Herramientas multimedia
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="size-3.5 shrink-0 text-emerald-500" />
              <span>
                <strong>My Workspace:</strong> Archivos privados en la nube e
                Historial de actividad
              </span>
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/pricing"
            className={cn(buttonVariants({ size: "lg" }), "gap-2")}
          >
            <Crown className="size-4" />
            Desbloquear con OMNIFY Pro
          </Link>
          <Link
            href={sectionHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "gap-1.5"
            )}
          >
            <ArrowLeft className="size-4" />
            Volver a {sectionName}
          </Link>
        </div>
      </div>
    </GlassPanel>
  )
}
