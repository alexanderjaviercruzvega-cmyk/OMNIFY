"use client"

import Link from "next/link"
import { useActionState } from "react"

import { BrandLogo } from "@/components/shared/brand-logo"
import { GlassPanel } from "@/components/shared/glass-panel"
import {
  requestPasswordResetAction,
  updatePasswordAction,
  type AuthActionState,
} from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface PasswordRecoveryFormProps {
  mode: "request" | "reset"
  setupMissing?: boolean
  notice?: string
}

const initialState: AuthActionState = {}

export function PasswordRecoveryForm({
  mode,
  setupMissing = false,
  notice,
}: PasswordRecoveryFormProps) {
  const isRequest = mode === "request"
  const [state, formAction, pending] = useActionState(
    isRequest ? requestPasswordResetAction : updatePasswordAction,
    initialState
  )

  return (
    <GlassPanel className="w-full max-w-md p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <BrandLogo showWordmark={false} />
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">
            {isRequest ? "Recupera tu contraseña" : "Crea una nueva contraseña"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isRequest
              ? "Te enviaremos un enlace seguro a tu correo."
              : "Elige una contraseña nueva para tu cuenta."}
          </p>
        </div>
      </div>

      {setupMissing && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200"
        >
          Configura Supabase en{" "}
          <code className="font-mono text-xs">.env.local</code> para activar
          esta función.
        </p>
      )}
      {notice && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200"
        >
          {notice}
        </p>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        {isRequest ? (
          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={state.values?.email ?? ""}
              autoComplete="email"
              placeholder="tu@correo.com"
              className="h-10"
              required
            />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="password">Nueva contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                className="h-10"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmation">Confirmar contraseña</Label>
              <Input
                id="confirmation"
                name="confirmation"
                type="password"
                autoComplete="new-password"
                minLength={8}
                className="h-10"
                required
              />
            </div>
          </>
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

        <Button type="submit" className="w-full" disabled={pending}>
          {pending
            ? "Procesando..."
            : isRequest
              ? "Enviar enlace"
              : "Actualizar contraseña"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </GlassPanel>
  )
}
