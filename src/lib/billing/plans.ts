export type SubscriptionPlanId = "free" | "pro" | "campus"
export type BillingCycle = "monthly" | "yearly"

export interface SubscriptionPlan {
  id: SubscriptionPlanId
  name: string
  badge: string
  tagline: string
  monthlyMxn: number
  yearlyMxn: number
  highlight?: boolean
  features: string[]
}

export interface SimulatedSubscription {
  planId: SubscriptionPlanId
  billingCycle: BillingCycle
  status: "active" | "canceled"
  orderId: string
  cardBrand: string
  cardLast4: string
  amountLabel: string
  startedAt: string
  nextBillingDate: string
  mode: "simulation"
}

export interface TestCardPreset {
  id: string
  label: string
  brand: "Visa" | "Mastercard"
  number: string
  expiry: string
  cvc: string
  pin: string
  outcome: "approve" | "decline"
  hint: string
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "free",
    name: "Gratis",
    badge: "Base",
    tagline: "Acceso inmediato a 35 herramientas esenciales sin costo.",
    monthlyMxn: 0,
    yearlyMxn: 0,
    features: [
      "Web Tools, Developer Hub, Learning Hub y Discover completos",
      "AI Center básico: Asistente inteligente y Resumidor",
      "Creative Studio básico: Paletas y Editor de imágenes",
      "My Workspace: Proyectos, Tareas, Notas, Calendario y Favoritos",
    ],
  },
  {
    id: "pro",
    name: "OMNIFY Pro",
    badge: "Recomendado",
    tagline: "Desbloquea las 8 herramientas PRO de IA, Creative Studio y Workspace.",
    monthlyMxn: 149,
    yearlyMxn: 1490,
    highlight: true,
    features: [
      "Desbloquea en AI Center: Ideas, Analizador de datos y Asistente de código",
      "Desbloquea en Creative Studio: Banners, Miniaturas HD y Multimedia",
      "Desbloquea en My Workspace: Archivos en la nube e Historial",
      "Insignia Pro en tu cuenta y acceso completo a 43/43 herramientas",
    ],
  },
  {
    id: "campus",
    name: "Equipos & Campus",
    badge: "Escolar",
    tagline: "Todas las herramientas PRO + beneficios para proyectos en equipo.",
    monthlyMxn: 349,
    yearlyMxn: 3490,
    features: [
      "Desbloquea las 43/43 herramientas (todo lo de OMNIFY Pro incluido)",
      "Pensado para equipos de clase, laboratorios y entregas grupales",
      "Insignia Equipos & Campus en tu perfil y comprobante de simulación",
      "Acceso prioritario a funciones colaborativas",
    ],
  },
]

export const TEST_CARD_PRESETS: TestCardPreset[] = [
  {
    id: "visa-ok",
    label: "Visa de prueba (Aprobada)",
    brand: "Visa",
    number: "4242 4242 4242 4242",
    expiry: "12/29",
    cvc: "424",
    pin: "1234",
    outcome: "approve",
    hint: "Simula un pago exitoso y activa el plan inmediatamente.",
  },
  {
    id: "mc-ok",
    label: "Mastercard de prueba (Aprobada)",
    brand: "Mastercard",
    number: "5555 5555 5555 4444",
    expiry: "08/30",
    cvc: "555",
    pin: "2026",
    outcome: "approve",
    hint: "Simula aprobación con tarjeta Mastercard ficticia.",
  },
  {
    id: "visa-decline",
    label: "Tarjeta de prueba (Rechazada)",
    brand: "Visa",
    number: "4000 0000 0000 0002",
    expiry: "11/28",
    cvc: "000",
    pin: "0000",
    outcome: "decline",
    hint: "Útil para demostrar el manejo de errores si un pago es rechazado.",
  },
]

export function getPlanById(id: string | undefined): SubscriptionPlan {
  return (
    SUBSCRIPTION_PLANS.find((plan) => plan.id === id) ?? SUBSCRIPTION_PLANS[0]!
  )
}

export function formatMxn(amount: number): string {
  if (amount === 0) return "$0 MXN"
  return `$${amount.toLocaleString("es-MX")} MXN`
}

export function parseStoredSubscription(
  raw: unknown
): SimulatedSubscription | null {
  if (!raw || typeof raw !== "object") return null
  const obj = raw as Partial<SimulatedSubscription>
  if (
    (obj.planId !== "free" && obj.planId !== "pro" && obj.planId !== "campus") ||
    (obj.status !== "active" && obj.status !== "canceled")
  ) {
    return null
  }
  return {
    planId: obj.planId,
    billingCycle: obj.billingCycle === "yearly" ? "yearly" : "monthly",
    status: obj.status,
    orderId: typeof obj.orderId === "string" ? obj.orderId : "SIM-000000",
    cardBrand: typeof obj.cardBrand === "string" ? obj.cardBrand : "Tarjeta Demo",
    cardLast4: typeof obj.cardLast4 === "string" ? obj.cardLast4 : "4242",
    amountLabel: typeof obj.amountLabel === "string" ? obj.amountLabel : "$0 MXN",
    startedAt:
      typeof obj.startedAt === "string"
        ? obj.startedAt
        : new Date().toISOString(),
    nextBillingDate:
      typeof obj.nextBillingDate === "string"
        ? obj.nextBillingDate
        : new Date().toISOString(),
    mode: "simulation",
  }
}

export function buildReceiptEmailHtml(params: {
  recipientName: string
  recipientEmail: string
  planName: string
  cycleLabel: string
  amountLabel: string
  orderId: string
  cardBrand: string
  cardLast4: string
  dateLabel: string
}): string {
  return `<!doctype html>
<html lang="es">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:24px;background:#0b0d17;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f8fafc;">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);border-radius:16px;background:#131729;padding:28px;">
      <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(139,92,246,0.2);color:#c4b5fd;font-size:12px;font-weight:600;margin-bottom:16px;">
        SIMULACIÓN ACADÉMICA · SIN COBRO REAL
      </div>
      <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff;">¡Pago simulado confirmado en OMNIFY!</h1>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#cbd5e1;">
        Hola <strong>${params.recipientName}</strong>, te confirmamos que tu suscripción de prueba a <strong>${params.planName}</strong> se activó correctamente. Este comprobante pertenece a un proyecto escolar y <strong>no se realizó ningún cargo monetario real</strong>.
      </p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
        <tr><td style="padding:8px 0;color:#94a3b8;border-bottom:1px solid rgba(255,255,255,0.08);">Folio de simulación</td><td style="padding:8px 0;text-align:right;font-family:monospace;color:#ffffff;border-bottom:1px solid rgba(255,255,255,0.08);">${params.orderId}</td></tr>
        <tr><td style="padding:8px 0;color:#94a3b8;border-bottom:1px solid rgba(255,255,255,0.08);">Plan activado</td><td style="padding:8px 0;text-align:right;color:#ffffff;border-bottom:1px solid rgba(255,255,255,0.08);">${params.planName} (${params.cycleLabel})</td></tr>
        <tr><td style="padding:8px 0;color:#94a3b8;border-bottom:1px solid rgba(255,255,255,0.08);">Monto simulado</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#34d399;border-bottom:1px solid rgba(255,255,255,0.08);">${params.amountLabel} (Cargo real: $0.00)</td></tr>
        <tr><td style="padding:8px 0;color:#94a3b8;border-bottom:1px solid rgba(255,255,255,0.08);">Método de prueba</td><td style="padding:8px 0;text-align:right;color:#ffffff;border-bottom:1px solid rgba(255,255,255,0.08);">${params.cardBrand} terminación •••• ${params.cardLast4}</td></tr>
        <tr><td style="padding:8px 0;color:#94a3b8;">Fecha</td><td style="padding:8px 0;text-align:right;color:#ffffff;">${params.dateLabel}</td></tr>
      </table>
      <p style="margin:0;font-size:12px;color:#94a3b8;">
        Enviado a ${params.recipientEmail} desde OMNIFY · Modo Demostración Escolar.
      </p>
    </div>
  </body>
</html>`
}
