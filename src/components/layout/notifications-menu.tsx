"use client"

import { Bell, Sparkles, Rocket, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Avisos de demostración. El sistema real de notificaciones
 * se conectará cuando exista backend (fases posteriores).
 */
const demoNotifications = [
  {
    id: 1,
    icon: Rocket,
    title: "Bienvenido a OMNIFY",
    detail: "Estás en la versión inicial de la plataforma.",
  },
  {
    id: 2,
    icon: Sparkles,
    title: "Nuevas secciones disponibles",
    detail: "Explora las siete áreas desde el menú lateral.",
  },
  {
    id: 3,
    icon: Info,
    title: "Herramientas en camino",
    detail: "Las herramientas se activarán por fases.",
  },
]

export function NotificationsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label="Notificaciones" />}
      >
        <span className="relative">
          <Bell className="size-5" />
          <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-brand-violet ring-2 ring-background" />
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-72 p-0">
        <div className="border-b px-3 py-2.5">
          <p className="text-sm font-medium">Notificaciones</p>
          <p className="text-xs text-muted-foreground">
            Datos de demostración
          </p>
        </div>
        <div className="p-1">
          {demoNotifications.map((item) => {
            const Icon = item.icon
            return (
              <DropdownMenuItem key={item.id} className="items-start gap-2.5 py-2">
                <Icon className="mt-0.5 size-4 text-brand-violet" />
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {item.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.detail}
                  </span>
                </span>
              </DropdownMenuItem>
            )
          })}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <p className="px-3 py-2 text-center text-xs text-muted-foreground">
          El sistema de notificaciones llegará en una fase posterior.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
