import { NextResponse } from "next/server"

import {
  buildReceiptEmailHtml,
  formatMxn,
  getPlanById,
  type BillingCycle,
  type SimulatedSubscription,
  type SubscriptionPlanId,
} from "@/lib/billing/plans"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

interface SimulatePayload {
  action?: "subscribe" | "cancel"
  planId?: SubscriptionPlanId
  billingCycle?: BillingCycle
  cardHolder?: string
  cardNumber?: string
  expiry?: string
  cvc?: string
  pin?: string
  notifyEmail?: string
}

function detectBrand(digits: string): string {
  if (digits.startsWith("4")) return "Visa Demo"
  if (digits.startsWith("5")) return "Mastercard Demo"
  if (digits.startsWith("3")) return "Amex Demo"
  return "Tarjeta Demo"
}

async function trySendReceiptEmail(params: {
  to: string
  toName: string
  subject: string
  html: string
}): Promise<{ sent: boolean; provider: string; note: string }> {
  const brevoKey = process.env.BREVO_API_KEY?.trim()
  const brevoSender = process.env.BREVO_SENDER_EMAIL?.trim()
  const brevoSenderName =
    process.env.BREVO_SENDER_NAME?.trim() || "OMNIFY Simulación"

  if (brevoKey) {
    if (!brevoSender) {
      return {
        sent: false,
        provider: "brevo",
        note: "Falta configurar BREVO_SENDER_EMAIL en Vercel con el correo remitente verificado en tu cuenta de Brevo.",
      }
    }

    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: brevoSenderName, email: brevoSender },
          to: [{ email: params.to, name: params.toName }],
          subject: params.subject,
          htmlContent: params.html,
        }),
      })

      if (!response.ok) {
        let errMsg = `HTTP ${response.status}`
        try {
          const body = (await response.json()) as { message?: string }
          if (body.message) errMsg = body.message
        } catch {
          // Ignorar fallo de lectura JSON.
        }
        return {
          sent: false,
          provider: "brevo",
          note: `El plan simulado se activó, pero Brevo rechazó el envío (${errMsg}). Verifica que BREVO_API_KEY sea una clave API v3 (empieza con xkeysib-) y que BREVO_SENDER_EMAIL esté verificado en Brevo.`,
        }
      }

      return {
        sent: true,
        provider: "brevo",
        note: `Correo de confirmación enviado vía Brevo a ${params.to}.`,
      }
    } catch {
      return {
        sent: false,
        provider: "brevo",
        note: "No se pudo conectar con Brevo; el comprobante quedó disponible en pantalla.",
      }
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim()
  if (resendKey) {
    const from =
      process.env.BILLING_FROM_EMAIL?.trim() ||
      "OMNIFY Simulación <onboarding@resend.dev>"

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject: params.subject,
          html: params.html,
        }),
      })

      if (!response.ok) {
        let errMsg = `HTTP ${response.status}`
        try {
          const body = (await response.json()) as { message?: string }
          if (body.message) errMsg = body.message
        } catch {
          // Ignorar fallo de lectura JSON.
        }
        return {
          sent: false,
          provider: "resend",
          note: `El plan simulado se activó, pero Resend no pudo enviar el correo (${errMsg}).`,
        }
      }

      return {
        sent: true,
        provider: "resend",
        note: `Correo de confirmación enviado correctamente a ${params.to}.`,
      }
    } catch {
      return {
        sent: false,
        provider: "resend",
        note: "No se pudo conectar con el servicio de correo; el recibo quedó disponible en pantalla.",
      }
    }
  }

  return {
    sent: false,
    provider: "preview",
    note: "Recibo generado en pantalla y en tu campana de notificaciones. Para enviarlo a cualquier correo real, agrega BREVO_API_KEY y BREVO_SENDER_EMAIL en las variables de entorno de Vercel.",
  }
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase no está configurado en el servidor." },
      { status: 503 }
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json(
      { error: "Debes iniciar sesión para simular una suscripción." },
      { status: 401 }
    )
  }

  let body: SimulatePayload
  try {
    body = (await request.json()) as SimulatePayload
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida." },
      { status: 400 }
    )
  }

  if (body.action === "cancel") {
    const canceledSub: SimulatedSubscription = {
      planId: "free",
      billingCycle: "monthly",
      status: "canceled",
      orderId: `SIM-CANCEL-${Date.now().toString().slice(-6)}`,
      cardBrand: "Ninguna",
      cardLast4: "0000",
      amountLabel: "$0 MXN",
      startedAt: new Date().toISOString(),
      nextBillingDate: new Date().toISOString(),
      mode: "simulation",
    }

    const { error } = await supabase.auth.updateUser({
      data: { subscription: canceledSub },
    })
    if (error) {
      return NextResponse.json(
        { error: "No se pudo actualizar tu plan en Supabase." },
        { status: 500 }
      )
    }

    return NextResponse.json({
      ok: true,
      subscription: canceledSub,
      emailStatus: {
        sent: false,
        provider: "none",
        note: "Tu cuenta regresó al plan Gratis (simulación).",
      },
    })
  }

  const planId: SubscriptionPlanId =
    body.planId === "pro" || body.planId === "campus" ? body.planId : "free"
  const billingCycle: BillingCycle =
    body.billingCycle === "yearly" ? "yearly" : "monthly"

  const plan = getPlanById(planId)
  const digits = String(body.cardNumber ?? "").replace(/\D/g, "")
  const cvc = String(body.cvc ?? "").replace(/\D/g, "")
  const pin = String(body.pin ?? "").trim()
  const expiry = String(body.expiry ?? "").trim()
  const cardHolder =
    String(body.cardHolder ?? "").trim() ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "Estudiante OMNIFY")
  const notifyEmail =
    String(body.notifyEmail ?? "").trim() || user.email || ""

  if (planId !== "free") {
    if (digits.length < 13 || digits.length > 19) {
      return NextResponse.json(
        { error: "Ingresa un número de tarjeta de prueba válido (16 dígitos)." },
        { status: 400 }
      )
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      return NextResponse.json(
        { error: "Usa el formato MM/AA en la fecha de vencimiento (ej. 12/29)." },
        { status: 400 }
      )
    }
    if (cvc.length < 3 || cvc.length > 4) {
      return NextResponse.json(
        { error: "El código de seguridad de prueba debe tener 3 o 4 dígitos." },
        { status: 400 }
      )
    }
    if (pin.length < 4) {
      return NextResponse.json(
        {
          error:
            "Escribe una contraseña o PIN de confirmación de prueba (mínimo 4 caracteres).",
        },
        { status: 400 }
      )
    }
    if (!notifyEmail || !notifyEmail.includes("@")) {
      return NextResponse.json(
        { error: "Indica un correo electrónico válido para la alerta de pago." },
        { status: 400 }
      )
    }

    // Tarjeta ficticia de rechazo para pruebas escolares
    if (digits.endsWith("0002")) {
      return NextResponse.json(
        {
          error:
            "Pago simulado rechazado (tarjeta de prueba terminación 0002). Prueba con la tarjeta Visa 4242 para simular una aprobación.",
        },
        { status: 402 }
      )
    }
  }

  const now = new Date()
  const nextDate = new Date(now)
  if (billingCycle === "yearly") {
    nextDate.setFullYear(nextDate.getFullYear() + 1)
  } else {
    nextDate.setMonth(nextDate.getMonth() + 1)
  }

  const amount = billingCycle === "yearly" ? plan.yearlyMxn : plan.monthlyMxn
  const amountLabel = formatMxn(amount)
  const orderId = `OMN-SIM-${now.getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
  const cardLast4 = digits.slice(-4) || "4242"
  const cardBrand = detectBrand(digits)

  // Nunca guardamos el número completo, CVC ni contraseña/PIN.
  const subscription: SimulatedSubscription = {
    planId,
    billingCycle,
    status: "active",
    orderId,
    cardBrand,
    cardLast4,
    amountLabel,
    startedAt: now.toISOString(),
    nextBillingDate: nextDate.toISOString(),
    mode: "simulation",
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: { subscription },
  })

  if (updateError) {
    return NextResponse.json(
      { error: "No se pudo guardar la suscripción simulada en tu cuenta." },
      { status: 500 }
    )
  }

  const dateLabel = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(now)
  const cycleLabel = billingCycle === "yearly" ? "Anual" : "Mensual"

  const receiptHtml = buildReceiptEmailHtml({
    recipientName: cardHolder,
    recipientEmail: notifyEmail,
    planName: plan.name,
    cycleLabel,
    amountLabel,
    orderId,
    cardBrand,
    cardLast4,
    dateLabel,
  })

  const emailStatus = await trySendReceiptEmail({
    to: notifyEmail,
    toName: cardHolder,
    subject: `[OMNIFY Simulación] Pago confirmado · ${plan.name} (${orderId})`,
    html: receiptHtml,
  })

  return NextResponse.json({
    ok: true,
    subscription,
    receiptHtml,
    emailStatus,
  })
}
