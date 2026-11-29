import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthForm } from "@/components/shared/auth-form"
import { AuroraBackground } from "@/components/shared/aurora-background"
import { safeRedirectPath } from "@/lib/auth/redirects"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Iniciar sesión",
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string
    setup?: string
    error?: string
    confirmed?: string
  }>
}) {
  const params = await searchParams
  if (isSupabaseConfigured()) {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) redirect(safeRedirectPath(params.next))
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center p-4">
      <AuroraBackground />
      <AuthForm
        mode="login"
        nextPath={safeRedirectPath(params.next)}
        setupMissing={
          params.setup === "supabase" || !isSupabaseConfigured()
        }
        emailConfirmed={params.confirmed === "1"}
        callbackError={
          params.error === "auth-callback" || params.error === "otp-expired"
        }
      />
    </div>
  )
}
