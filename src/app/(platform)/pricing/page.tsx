import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { SubscriptionSimulator } from "@/components/billing/subscription-simulator"
import { parseStoredSubscription } from "@/lib/billing/plans"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Planes y suscripción",
}

export default async function PricingPage() {
  if (!isSupabaseConfigured()) redirect("/login?setup=supabase")

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const initialSubscription = parseStoredSubscription(
    user.user_metadata?.subscription
  )
  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : user.email?.split("@")[0] ?? "Estudiante"

  const brevoConfigured = Boolean(
    process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim()
  )
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim())
  const emailProvider = brevoConfigured
    ? "Brevo"
    : resendConfigured
      ? "Resend"
      : null

  return (
    <SubscriptionSimulator
      initialSubscription={initialSubscription}
      userEmail={user.email ?? ""}
      userName={fullName}
      emailProvider={emailProvider}
    />
  )
}
