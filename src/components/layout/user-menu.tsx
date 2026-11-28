"use client"

import Link from "next/link"
import { Plus, Settings, User } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Menú de cuenta. La autenticación real se implementa en la Fase 2,
 * por lo que ahora se muestra el estado "invitado" con enlaces reales.
 */
export function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" aria-label="Cuenta" />}
      >
        <Avatar className="size-7">
          <AvatarFallback className="bg-brand-gradient text-white">
            <User className="size-4" />
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-56">
        <div className="px-2 py-1.5">
          <p className="text-sm font-medium">Invitado</p>
          <p className="text-xs text-muted-foreground">Sesión no iniciada</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/login" />}>
          <User className="size-4" />
          Iniciar sesión
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/register" />}>
          <Plus className="size-4" />
          Crear cuenta
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/settings" />}>
          <Settings className="size-4" />
          Configuración
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
