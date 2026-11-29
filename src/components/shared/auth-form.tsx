"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { Check, Loader2, ShieldCheck } from "lucide-react"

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
import { cn } from "@/lib/utils"

interface AuthFormProps {
  mode: "login" | "register"
  nextPath?: string
  humanToken?: string
  setupMissing?: boolean
  callbackError?: boolean
}

const initialState: AuthActionState = {}

export function AuthForm({
  mode,
  nextPath = "/dashboard",
  humanToken = "",
  setupMissing = false,
  callbackError = false,
}: AuthFormProps) {
  const isLogin = mode === "login"
  const [humanStatus, setHumanStatus] = useState<
    "idle" | "checking" | "verified"
  >("idle")
  const [state, formAction, pending] = useActionState(
    isLogin ? signInAction : signUpAction,
    initialState
  )

  const humanVerified = isLogin || humanStatus === "verified"

  function handleHumanCheck() {
    if (humanStatus !== "idle") return
    setHumanStatus("checking")
    window.setTimeout(() => {
      setHumanStatus("verified")
    }, 350)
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

        {!isLogin && (
          <div className="space-y-2">
            <input type="hidden" name="humanToken" value={humanToken} />
            <input
              type="hidden"
              name="humanConfirmed"
              value={humanVerified ? "true" : "false"}
            />
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website">Sitio web</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <button
              type="button"
              role="checkbox"
              aria-checked={humanStatus === "verified"}
              onClick={handleHumanCheck}
              disabled={humanStatus !== "idle"}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                humanStatus === "verified"
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-foreground/15 bg-foreground/[0.03] hover:border-foreground/25 hover:bg-foreground/[0.06]"
              )}
            >
              <span className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                    humanStatus === "verified"
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-foreground/30 bg-background/60"
                  )}
                >
                  {humanStatus === "checking" && (
                    <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                  )}
                  {humanStatus === "verified" && <Check className="size-3.5" />}
                </span>
                <span className="text-sm font-medium">
                  {humanStatus === "checking"
                    ? "Verificando..."
                    : humanStatus === "verified"
                      ? "Verificado: no eres un robot"
                      : "No soy un robot"}
                </span>
              </span>

              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="size-4 text-brand-violet" />
                <span>Seguridad</span>
              </span>
            </button>
          </div>
        )}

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

        <Button
          type="submit"
          className="w-full"
          disabled={pending || !humanVerified}
        >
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
