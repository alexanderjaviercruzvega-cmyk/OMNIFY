import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, LayoutDashboard, Sparkles } from "lucide-react"

import { GlassPanel } from "@/components/shared/glass-panel"
import { SectionCard } from "@/components/shared/section-card"
import { SectionHeader } from "@/components/shared/section-header"
import { buttonVariants } from "@/components/ui/button"
import { sections } from "@/lib/constants/navigation"
import { tools } from "@/lib/constants/tools"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Panel",
}

/** Panel principal: bienvenida, métricas del catálogo y acceso a las secciones. */
export default function DashboardPage() {
  const available = tools.filter((tool) => tool.status === "disponible").length
  const upcoming = tools.length - available

  const stats = [
    { label: "Secciones", value: sections.length, hint: "módulos integrados" },
    { label: "Herramientas", value: tools.length, hint: "en el catálogo" },
    { label: "Disponibles", value: available, hint: "listas para usar" },
    { label: "En preparación", value: upcoming, hint: "próximas fases" },
  ]

  return (
    <div className="space-y-8">
      <SectionHeader
        icon={LayoutDashboard}
        title="Panel"
        description="Tu punto de partida en OMNIFY. Recorre las secciones y descubre lo que viene."
      />

      <GlassPanel className="relative overflow-hidden p-6 sm:p-8">
        <div className="absolute -top-24 -right-16 size-64 rounded-full bg-brand-violet/20 blur-3xl" />
        <div className="relative space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-foreground/5 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5" />
            Fase 6 · My Workspace activo
          </span>
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Bienvenido a <span className="text-gradient">OMNIFY</span>
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Una plataforma, infinitas posibilidades. Ya tienes activos My
            Workspace, Creative Studio, Developer Hub y Web Tools con datos
            asociados a tu cuenta.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/workspace"
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
            >
              Abrir My Workspace
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/creative-studio"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4"
              )}
            >
              Creative Studio
            </Link>
            <Link
              href="/developer-hub"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4"
              )}
            >
              Developer Hub
            </Link>
            <Link
              href="/web-tools"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4"
              )}
            >
              Web Tools
            </Link>
          </div>
        </div>
      </GlassPanel>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <GlassPanel key={stat.label} className="p-5">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{stat.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
          </GlassPanel>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">Secciones</h2>
          <span className="text-xs text-muted-foreground">
            {sections.length} módulos
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => (
            <SectionCard key={section.id} section={section} />
          ))}
        </div>
      </section>
    </div>
  )
}
