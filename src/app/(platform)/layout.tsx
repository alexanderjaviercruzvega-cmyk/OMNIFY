import { redirect } from "next/navigation"

import { PlatformShell } from "@/components/layout/platform-shell"
import { getPlanById, parseStoredSubscription } from "@/lib/billing/plans"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"

/**
 * Layout del área interna de la plataforma.
 * Aplica el armazón común (menú lateral, barra superior y fondo) a todas
 * las páginas de secciones, panel y configuración.
 */
export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isSupabaseConfigured()) redirect("/login?setup=supabase")

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const metadataName = user.user_metadata?.full_name
  const storedSub = parseStoredSubscription(user.user_metadata?.subscription)
  const activePlan =
    storedSub?.status === "active"
      ? getPlanById(storedSub.planId)
      : getPlanById("free")

  const account = {
    displayName:
      typeof metadataName === "string" ? metadataName : user.email ?? "Usuario",
    email: user.email ?? "",
    planLabel: activePlan.name,
  }

  return <PlatformShell account={account}>{children}</PlatformShell>
}
