import type { Metadata } from "next"
import Link from "next/link"
import { Bell, Languages, Palette, Settings as SettingsIcon, UserCog } from "lucide-react"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import { GlassPanel } from "@/components/shared/glass-panel"
import { SectionHeader } from "@/components/shared/section-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Configuración",
}

/** Preferencias visuales y acceso a las opciones de cuenta. */
export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={SettingsIcon}
        title="Configuración"
        description="Ajusta la apariencia y las preferencias de tu cuenta."
        gradient="from-slate-500 to-slate-700"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <Palette className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">Tema</p>
              <p className="text-sm text-muted-foreground">
                Alterna entre modo claro y oscuro. Se guarda en tu navegador.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </GlassPanel>

        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <Languages className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">Idioma</p>
              <p className="text-sm text-muted-foreground">
                Selección de idioma de la interfaz.
              </p>
            </div>
          </div>
          <Badge variant="secondary">Próximamente</Badge>
        </GlassPanel>

        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <Bell className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">Notificaciones</p>
              <p className="text-sm text-muted-foreground">
                Avisos de actividad y novedades de la plataforma.
              </p>
            </div>
          </div>
          <Badge variant="secondary">Próximamente</Badge>
        </GlassPanel>

        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <UserCog className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">Cuenta</p>
              <p className="text-sm text-muted-foreground">
                Edita el nombre de tu perfil y administra el acceso.
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Abrir perfil
          </Link>
        </GlassPanel>
      </div>
    </div>
  )
}
