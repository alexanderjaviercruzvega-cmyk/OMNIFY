import type { Metadata } from "next"

import { AuroraBackground } from "@/components/shared/aurora-background"
import { PasswordRecoveryForm } from "@/components/shared/password-recovery-form"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export const metadata: Metadata = {
  title: "Recuperar contraseña",
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

  return (
    <div className="relative flex min-h-svh items-center justify-center p-4">
      <AuroraBackground />
      <PasswordRecoveryForm
        mode="request"
        setupMissing={!isSupabaseConfigured()}
        notice={
          params.error === "session"
            ? "El enlace expiró o ya fue usado. Solicita uno nuevo."
            : undefined
        }
      />
    </div>
  )
}
