"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  updateProfileAction,
  type AuthActionState,
} from "@/lib/actions/auth"

const initialState: AuthActionState = {}

export function ProfileForm({
  displayName,
  email,
}: {
  displayName: string
  email: string
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState
  )

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="profile-name">Nombre</Label>
        <Input
          id="profile-name"
          name="name"
          defaultValue={state.values?.name ?? displayName}
          autoComplete="name"
          minLength={2}
          className="h-10"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile-email">Correo electrónico</Label>
        <Input
          id="profile-email"
          value={email}
          className="h-10"
          readOnly
          aria-describedby="profile-email-help"
        />
        <p id="profile-email-help" className="text-xs text-muted-foreground">
          El correo se administra desde la configuración de autenticación.
        </p>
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

      <Button type="submit" disabled={pending}>
        {pending ? "Guardando..." : "Guardar cambios"}
      </Button>
    </form>
  )
}
