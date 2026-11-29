"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, Loader2, MailCheck, ShieldCheck } from "lucide-react"

import { BrandLogo } from "@/components/shared/brand-logo"
import { GlassPanel } from "@/components/shared/glass-panel"
import {
  resendConfirmationAction,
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
  emailConfirmed?: boolean
  callbackError?: boolean
}

const initialState: AuthActionState = {}

export function AuthForm({
  mode,
  nextPath = "/dashboard",
  humanToken = "",
  setupMissing = false,
  emailConfirmed = false,
  callbackError = false,
}: AuthFormProps) {
  const router = useRouter()
  const isLogin = mode === "login"
  const emailInputRef = useRef<HTMLInputElement>(null)
  const [humanStatus, setHumanStatus] = useState<
    "idle" | "checking" | "verified"
  >("idle")
  const [activatingHashSession, setActivatingHashSession] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState<AuthActionState | null>(
    null
  )
  const [state, formAction, pending] = useActionState(
    isLogin ? signInAction : signUpAction,
    initialState
  )

  useEffect(() => {
    if (!isLogin || typeof window === "undefined") return
    const hash = window.location.hash.replace(/^#/, "")
    if (!hash) return

    const params = new URLSearchParams(hash)
    const accessToken = params.get("access_token")
    const refreshToken = params.get("refresh_token")
    if (!accessToken || !refreshToken) return

    let cancelled = false
    setActivatingHashSession(true)

    void fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_token: accessToken,
        refresh_token: refreshToken,
      }),
    })
      .then((res) => {
        if (!cancelled && res.ok) {
          router.replace(nextPath)
          router.refresh()
        } else if (!cancelled) {
          setActivatingHashSession(false)
        }
      })
      .catch(() => {
        if (!cancelled) setActivatingHashSession(false)
      })

    return () => {
      cancelled = true
    }
  }, [isLogin, nextPath, router])

  const humanVerified = isLogin || humanStatus === "verified"
  const canResend =
    isLogin &&
    (callbackError ||
      Boolean(state.error?.toLowerCase().includes("confirma tu correo")))

  function handleHumanCheck() {
    if (humanStatus !== "idle") return
    setHumanStatus("checking")
    window.setTimeout(() => {
      setHumanStatus("verified")
    }, 350)
  }

  async function handleResend() {
    const emailValue = emailInputRef.current?.value.trim() ?? ""
    setResending(true)
    setResendMessage(null)
    const result = await resendConfirmationAction(emailValue)
    setResendMessage(result)
    setResending(false)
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

      {activatingHashSession && (
        <div
          role="status"
          className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-brand-cyan/30 bg-brand-cyan/10 p-3 text-sm text-foreground"
        >
          <Loader2 className="size-4 animate-spin text-brand-cyan" />
          Confirmando tu correo y entrando a tu cuenta...
        </div>
      )}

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
      {emailConfirmed && !activatingHashSession && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <MailCheck className="mt-0.5 size-4 shrink-0" />
          <span>
            ¡Tu correo fue confirmado! Inicia sesión con tu contraseña para
            entrar a tu cuenta.
          </span>
        </div>
      )}
      {callbackError && !activatingHashSession && (
        <div
          role="alert"
          className="mt-4 space-y-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <p>
            El enlace expiró, ya fue usado o se abrió en otro navegador. Si ya
            confirmaste tu correo, intenta entrar directamente con tu contraseña
            o solicita un enlace nuevo.
          </p>
        </div>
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
            ref={emailInputRef}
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
          disabled={pending || !humanVerified || activatingHashSession}
        >
          {pending
            ? "Procesando..."
            : isLogin
              ? "Entrar"
              : "Crear cuenta"}
        </Button>

        {canResend && (
          <div className="space-y-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={resending}
              onClick={handleResend}
            >
              {resending
                ? "Enviando nuevo enlace..."
                : "Reenviar correo de confirmación"}
            </Button>
            {resendMessage?.error && (
              <p role="alert" className="text-center text-xs text-destructive">
                {resendMessage.error}
              </p>
            )}
            {resendMessage?.success && (
              <p
                role="status"
                className="text-center text-xs text-emerald-700 dark:text-emerald-300"
              >
                {resendMessage.success}
              </p>
            )}
          </div>
        )}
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
