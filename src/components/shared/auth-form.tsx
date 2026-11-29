"use client"

import { useActionState } from "react"
import Link from "next/link"

import { BrandLogo } from "@/components/shared/brand-logo"
import { GlassPanel } from "@/components/shared/glass-panel"
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface AuthFormProps {
  mode: "login" | "register"
  nextPath?: string
  setupMissing?: boolean
  callbackError?: boolean
}

const initialState: AuthActionState = {}

export function AuthForm({
  mode,
  nextPath = "/dashboard",
  setupMissing = false,
  callbackError = false,
}: AuthFormProps) {
  const isLogin = mode === "login"
  const [state, formAction, pending] = useActionState(
    isLogin ? signInAction : signUpAction,
    initialState
  )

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

      {setupMissing && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200"
        >
          Añade las variables de Supabase en{" "}
          <code className="font-mono text-xs">.env.local</code> y reinicia el
          servidor para habilitar las cuentas.
        </div>
      )}
      {callbackError && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          El enlace expiró o no es válido. Solicita uno nuevo e inténtalo otra vez.
        </p>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={nextPath} />
        {!isLogin && (
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              name="name"
              defaultValue={state.values?.name ?? ""}
              placeholder="Tu nombre"
              autoComplete="name"
              className="h-10"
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
            defaultValue={state.values?.email ?? ""}
            placeholder="tu@correo.com"
            autoComplete="email"
            className="h-10"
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
            minLength={isLogin ? undefined : 8}
            className="h-10"
            required
          />
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {state.error}
          </p>
        )}
        {state.success && (
          <p
            role="status"
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"
          >
            {state.success}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending
            ? "Procesando..."
            : isLogin
              ? "Entrar"
              : "Crear cuenta"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isLogin ? (
          <span className="flex flex-col gap-3">
            <span>
              ¿Olvidaste tu contraseña?{" "}
              <Link
                href="/forgot-password"
                className="font-medium text-foreground hover:underline"
              >
                Recuperarla
              </Link>
            </span>
            <span>
              ¿No tienes cuenta?{" "}
              <Link
                href="/register"
                className="font-medium text-foreground hover:underline"
              >
                Regístrate
              </Link>
            </span>
          </span>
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
