import type { Metadata } from "next"

import { AuthForm } from "@/components/shared/auth-form"
import { AuroraBackground } from "@/components/shared/aurora-background"

export const metadata: Metadata = {
  title: "Iniciar sesión",
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-svh items-center justify-center p-4">
      <AuroraBackground />
      <AuthForm mode="login" />
    </div>
  )
}
