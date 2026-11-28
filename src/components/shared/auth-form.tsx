"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { toast } from "sonner"

import { BrandLogo } from "@/components/shared/brand-logo"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface AuthFormProps {
  mode: "login" | "register"
}

/**
 * Formulario de acceso. La autenticación real llega en la Fase 2, por lo que
 * el envío informa honestamente de que todavía no está disponible.
 */
export function AuthForm({ mode }: AuthFormProps) {
  const isLogin = mode === "login"

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    toast.info(
      isLogin
        ? "El inicio de sesión estará disponible en la Fase 2."
        : "El registro estará disponible en la Fase 2.",
      { description: "Todavía estamos preparando la autenticación." }
    )
  }

  return (
    <GlassPanel className="w-full max-w-md p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <BrandLogo showWordmark={false} />
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">
            {isLogin ? "Inicia sesión" : "Crea tu cuenta"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isLogin
              ? "Accede a tu espacio de trabajo en OMNIFY."
              : "Únete y empieza a usar las herramientas."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {!isLogin && (
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              name="name"
              placeholder="Tu nombre"
              autoComplete="name"
              required
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="tu@correo.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
          />
        </div>

        <Button type="submit" className="w-full">
          {isLogin ? "Entrar" : "Crear cuenta"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isLogin ? (
          <>
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="font-medium text-foreground hover:underline">
              Regístrate
            </Link>
          </>
        ) : (
          <>
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-medium text-foreground hover:underline">
              Inicia sesión
            </Link>
          </>
        )}
      </p>
    </GlassPanel>
  )
}
