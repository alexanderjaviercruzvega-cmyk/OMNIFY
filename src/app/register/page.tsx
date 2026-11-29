import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthForm } from "@/components/shared/auth-form"
import { AuroraBackground } from "@/components/shared/aurora-background"
import { createHumanCheckToken } from "@/lib/auth/human-check"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Crear cuenta",
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>
}) {
  const params = await searchParams
  if (isSupabaseConfigured()) {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) redirect("/dashboard")
  }

  const humanToken = createHumanCheckToken()

  return (
    <div className="relative flex min-h-svh items-center justify-center p-4">
      <AuroraBackground />
      <AuthForm
        mode="register"
        humanToken={humanToken}
        setupMissing={
          params.setup === "supabase" || !isSupabaseConfigured()
        }
      />
    </div>
  )
}
