import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Crown, KeyRound, UserRound } from "lucide-react"
import Link from "next/link"

import { ProfileForm } from "@/components/shared/profile-form"
import { SectionHeader } from "@/components/shared/section-header"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getPlanById, parseStoredSubscription } from "@/lib/billing/plans"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Mi perfil",
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const metadataName = user.user_metadata?.full_name
  const displayName =
    typeof metadataName === "string" ? metadataName : user.email ?? "Usuario"
  const storedSub = parseStoredSubscription(user.user_metadata?.subscription)
  const activePlan =
    storedSub?.status === "active"
      ? getPlanById(storedSub.planId)
      : getPlanById("free")
  const createdAt = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
  }).format(new Date(user.created_at))

  return (
    <div className="space-y-8">
      <SectionHeader
        icon={UserRound}
        title="Mi perfil"
        description="Administra los datos de tu cuenta OMNIFY."
        gradient="from-violet-500 to-blue-500"
      />

      {params.error === "signout" && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          No se pudo cerrar la sesión. Inténtalo de nuevo.
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <GlassPanel className="space-y-6 p-6">
          <div>
            <h2 className="font-semibold">Información personal</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Actualiza el nombre que aparece en tu cuenta.
            </p>
          </div>
          <ProfileForm displayName={displayName} email={user.email ?? ""} />
        </GlassPanel>

        <div className="space-y-4">
          <GlassPanel className="space-y-4 p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
                <KeyRound className="size-5 text-foreground/80" />
              </span>
              <div>
                <h2 className="font-semibold">Seguridad</h2>
                <p className="text-sm text-muted-foreground">
                  Protege el acceso a tu cuenta.
                </p>
              </div>
            </div>
            <Link
              href="/forgot-password"
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              Restablecer contraseña por correo
            </Link>
          </GlassPanel>

          <GlassPanel className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
                  <Crown className="size-5 text-foreground/80" />
                </span>
                <div>
                  <h2 className="font-semibold">Plan actual</h2>
                  <p className="text-xs text-muted-foreground">
                    Simulación académica (sin cobros)
                  </p>
                </div>
              </div>
              <Badge variant={activePlan.id === "free" ? "secondary" : "default"}>
                {activePlan.name}
              </Badge>
            </div>
            <Link
              href="/pricing"
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              Administrar o simular suscripción
            </Link>
          </GlassPanel>

          <GlassPanel className="space-y-2 p-6">
            <h2 className="font-semibold">Cuenta</h2>
            <p className="text-sm text-muted-foreground">
              Miembro desde {createdAt}
            </p>
            <p className="break-all font-mono text-xs text-muted-foreground">
              ID: {user.id}
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}
