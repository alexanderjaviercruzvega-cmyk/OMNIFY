import {
  getPlanById,
  parseStoredSubscription,
  type SubscriptionPlanId,
} from "@/lib/billing/plans"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export interface UserSubscriptionAccess {
  planId: SubscriptionPlanId
  planName: string
  hasPro: boolean
}

export function resolveAccessFromMetadata(
  userMetadata: Record<string, unknown> | undefined
): UserSubscriptionAccess {
  const stored = parseStoredSubscription(userMetadata?.subscription)
  const activePlanId: SubscriptionPlanId =
    stored?.status === "active" ? stored.planId : "free"
  const plan = getPlanById(activePlanId)

  return {
    planId: activePlanId,
    planName: plan.name,
    hasPro: activePlanId === "pro" || activePlanId === "campus",
  }
}

export async function getCurrentUserAccess(): Promise<UserSubscriptionAccess> {
  if (!isSupabaseConfigured()) {
    return { planId: "free", planName: "Gratis", hasPro: false }
  }

  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { planId: "free", planName: "Gratis", hasPro: false }
    }

    return resolveAccessFromMetadata(
      user.user_metadata as Record<string, unknown> | undefined
    )
  } catch {
    return { planId: "free", planName: "Gratis", hasPro: false }
  }
}
