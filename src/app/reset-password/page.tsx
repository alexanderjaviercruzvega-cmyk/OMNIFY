import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuroraBackground } from "@/components/shared/aurora-background"
import { PasswordRecoveryForm } from "@/components/shared/password-recovery-form"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Nueva contraseña",
}

export const dynamic = "force-dynamic"

export default async function ResetPasswordPage() {
  const configured = isSupabaseConfigured()
  if (configured) {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) redirect("/forgot-password?error=session")
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center p-4">
      <AuroraBackground />
      <PasswordRecoveryForm mode="reset" setupMissing={!configured} />
    </div>
  )
}
