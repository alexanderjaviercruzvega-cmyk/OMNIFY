"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { usePreferences } from "@/components/providers/preferences-provider"
import { GlassPanel } from "@/components/shared/glass-panel"
import { SectionHeader } from "@/components/shared/section-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  formatMxn,
  getPlanById,
  SUBSCRIPTION_PLANS,
  TEST_CARD_PRESETS,
  type BillingCycle,
  type SimulatedSubscription,
  type SubscriptionPlanId,
  type TestCardPreset,
} from "@/lib/billing/plans"
import { cn } from "@/lib/utils"

interface SubscriptionSimulatorProps {
  initialSubscription: SimulatedSubscription | null
  userEmail: string
  userName: string
  emailProvider: string | null
}

function formatCardInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16)
  return digits.replace(/(.{4})/g, "$1 ").trim()
}

function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function SubscriptionSimulator({
  initialSubscription,
  userEmail,
  userName,
  emailProvider,
}: SubscriptionSimulatorProps) {
  const router = useRouter()
  const { pushNotification } = usePreferences()

  const [subscription, setSubscription] =
    useState<SimulatedSubscription | null>(initialSubscription)
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    initialSubscription?.billingCycle ?? "monthly"
  )
  const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlanId>(
    initialSubscription?.planId && initialSubscription.planId !== "free"
      ? initialSubscription.planId
      : "pro"
  )

  const defaultPreset = TEST_CARD_PRESETS[0]!
  const [cardHolder, setCardHolder] = useState(userName || "Estudiante OMNIFY")
  const [cardNumber, setCardNumber] = useState(defaultPreset.number)
  const [expiry, setExpiry] = useState(defaultPreset.expiry)
  const [cvc, setCvc] = useState(defaultPreset.cvc)
  const [pin, setPin] = useState(defaultPreset.pin)
  const [showPin, setShowPin] = useState(false)
  const [notifyEmail, setNotifyEmail] = useState(userEmail)

  const [submitting, setSubmitting] = useState(false)
  const [canceling, setCanceling] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [receiptHtml, setReceiptHtml] = useState<string | null>(null)
  const [emailStatus, setEmailStatus] = useState<{
    sent: boolean
    note: string
  } | null>(null)

  const activePlanId: SubscriptionPlanId =
    subscription?.status === "active" ? subscription.planId : "free"
  const activePlan = getPlanById(activePlanId)
  const selectedPlan = getPlanById(selectedPlanId)
  const selectedPrice =
    billingCycle === "yearly"
      ? selectedPlan.yearlyMxn
      : selectedPlan.monthlyMxn

  function applyPreset(preset: TestCardPreset) {
    setCardNumber(preset.number)
    setExpiry(preset.expiry)
    setCvc(preset.cvc)
    setPin(preset.pin)
    setErrorMsg(null)
    toast.info(`Datos de prueba cargados: ${preset.label}`)
  }

  async function handleSimulateCheckout(event: React.FormEvent) {
    event.preventDefault()
    setErrorMsg(null)
    setSubmitting(true)

    try {
      const response = await fetch("/api/billing/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "subscribe",
          planId: selectedPlanId,
          billingCycle,
          cardHolder,
          cardNumber,
          expiry,
          cvc,
          pin,
          notifyEmail,
        }),
      })

      const data = (await response.json()) as {
        ok?: boolean
        error?: string
        subscription?: SimulatedSubscription
        receiptHtml?: string
        emailStatus?: { sent: boolean; note: string }
      }

      if (!response.ok || !data.ok || !data.subscription) {
        const message =
          data.error || "No se pudo completar la simulación de pago."
        setErrorMsg(message)
        toast.error(message)
        return
      }

      setSubscription(data.subscription)
      setReceiptHtml(data.receiptHtml ?? null)
      setEmailStatus(data.emailStatus ?? null)

      pushNotification({
        title: `Pago simulado confirmado · ${selectedPlan.name}`,
        detail: `Folio ${data.subscription.orderId} · ${data.subscription.amountLabel} (Sin cobro real).`,
        kind: "activity",
        fireBrowser: true,
      })

      toast.success(
        `¡Suscripción simulada a ${selectedPlan.name} activada! ($0.00 real)`
      )
      router.refresh()
    } catch {
      const fallback = "Error de red al simular el pago. Inténtalo de nuevo."
      setErrorMsg(fallback)
      toast.error(fallback)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCancelSubscription() {
    setCanceling(true)
    setErrorMsg(null)
    try {
      const response = await fetch("/api/billing/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      })
      const data = (await response.json()) as {
        ok?: boolean
        error?: string
        subscription?: SimulatedSubscription
      }
      if (!response.ok || !data.ok || !data.subscription) {
        toast.error(data.error || "No se pudo cancelar la suscripción simulada.")
        return
      }
      setSubscription(data.subscription)
      setReceiptHtml(null)
      setEmailStatus(null)
      pushNotification({
        title: "Suscripción simulada cancelada",
        detail: "Tu cuenta regresó al plan Gratis.",
        kind: "system",
      })
      toast.info("Plan restaurado a Gratis (simulación).")
      router.refresh()
    } finally {
      setCanceling(false)
    }
  }

  function handleDownloadReceipt() {
    if (!receiptHtml || !subscription) return
    const blob = new Blob([receiptHtml], { type: "text/html;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `comprobante-${subscription.orderId}.html`
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Comprobante descargado.")
  }

  const cardBrandLabel = cardNumber.startsWith("5")
    ? "MASTERCARD DEMO"
    : "VISA DEMO"

  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Crown}
        title="Planes y suscripción (Simulador)"
        description="Demostración interactiva del flujo de pago y confirmación por correo para proyecto escolar."
        gradient="from-violet-500 to-fuchsia-500"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
          <ShieldCheck className="size-3.5" />
          Modo simulación · $0.00 cobro real
        </span>
      </SectionHeader>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-semibold">
            Aviso importante — Entorno de simulación académica (sin cobro real)
          </p>
          <p>
            Esta pasarela es únicamente para demostración escolar: no procesa
            pagos reales ni guarda números completos de tarjeta, CVC ni
            contraseñas. <strong>No ingreses tarjetas ni claves reales</strong>;
            utiliza los botones de tarjetas ficticias de prueba.
          </p>
        </div>
      </div>

      <GlassPanel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Plan actual en tu cuenta
            </span>
            <Badge
              className={cn(
                activePlanId === "free"
                  ? "bg-foreground/10 text-foreground"
                  : "bg-brand-violet text-white"
              )}
            >
              {activePlan.name}
            </Badge>
            {subscription?.status === "active" && activePlanId !== "free" && (
              <Badge variant="outline" className="font-mono text-[11px]">
                Folio: {subscription.orderId}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {subscription?.status === "active" && activePlanId !== "free"
              ? `Activado en modo simulación (${subscription.amountLabel} · ${subscription.cardBrand} •••• ${subscription.cardLast4}).`
              : "Estás en el plan Gratis. Elige Pro o Equipos para probar el flujo completo de pago simulado."}
          </p>
        </div>

        {activePlanId !== "free" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={canceling}
            onClick={handleCancelSubscription}
          >
            {canceling ? "Cancelando..." : "Volver al plan Gratis"}
          </Button>
        )}
      </GlassPanel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">1. Elige un plan</h2>
        <div className="inline-flex rounded-xl border border-foreground/10 bg-foreground/[0.03] p-1 text-xs">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={cn(
              "rounded-lg px-3 py-1.5 font-medium transition-colors",
              billingCycle === "monthly"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("yearly")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
              billingCycle === "yearly"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span>Anual</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              -17%
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const price =
            billingCycle === "yearly" ? plan.yearlyMxn : plan.monthlyMxn
          const isCurrent = activePlanId === plan.id
          const isSelected = selectedPlanId === plan.id

          return (
            <GlassPanel
              key={plan.id}
              className={cn(
                "flex flex-col justify-between gap-5 p-6 transition-all",
                isSelected && plan.id !== "free"
                  ? "border-brand-violet/60 ring-1 ring-brand-violet/30"
                  : plan.highlight
                    ? "border-brand-violet/30"
                    : ""
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={plan.highlight ? "default" : "secondary"}>
                    {plan.badge}
                  </Badge>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" />
                      Plan activo
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {plan.tagline}
                  </p>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight">
                    {formatMxn(price)}
                  </span>
                  {price > 0 && (
                    <span className="text-xs text-muted-foreground">
                      / {billingCycle === "yearly" ? "año" : "mes"} (simulado)
                    </span>
                  )}
                </div>

                <ul className="space-y-2 text-xs text-muted-foreground">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.id === "free" ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isCurrent || canceling}
                  onClick={handleCancelSubscription}
                  className="w-full"
                >
                  {isCurrent ? "Plan actual" : "Cambiar a Gratis"}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => {
                    setSelectedPlanId(plan.id)
                    setErrorMsg(null)
                  }}
                  className="w-full gap-1.5"
                >
                  <Sparkles className="size-4" />
                  {isSelected
                    ? `Seleccionado (${plan.name})`
                    : `Simular ${plan.name}`}
                </Button>
              )}
            </GlassPanel>
          )
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,1fr)]">
        <GlassPanel className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground/10 pb-4">
            <div>
              <h2 className="text-lg font-semibold">
                2. Simulador de método de pago
              </h2>
              <p className="text-xs text-muted-foreground">
                Plan seleccionado: <strong>{selectedPlan.name}</strong> (
                {formatMxn(selectedPrice)} ·{" "}
                {billingCycle === "yearly" ? "Anual" : "Mensual"} — cargo real
                $0.00)
              </p>
            </div>
            <Badge variant="secondary" className="gap-1">
              <Lock className="size-3" />
              Solo pruebas
            </Badge>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Cargar tarjeta ficticia de prueba en un clic:
            </p>
            <div className="flex flex-wrap gap-2">
              {TEST_CARD_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => applyPreset(preset)}
                  className={cn(
                    "gap-1.5",
                    preset.outcome === "decline" &&
                      "border-rose-500/30 text-rose-600 hover:text-rose-600 dark:text-rose-400"
                  )}
                >
                  <CreditCard className="size-3.5" />
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSimulateCheckout} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="sim-holder">Nombre del titular (prueba)</Label>
                <Input
                  id="sim-holder"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Ej. Alexander Cruz"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="sim-card">
                  Número de tarjeta ficticia de prueba
                </Label>
                <Input
                  id="sim-card"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(formatCardInput(e.target.value))
                  }
                  placeholder="4242 4242 4242 4242"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sim-expiry">Vencimiento (MM/AA)</Label>
                <Input
                  id="sim-expiry"
                  value={expiry}
                  onChange={(e) =>
                    setExpiry(formatExpiryInput(e.target.value))
                  }
                  placeholder="12/29"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sim-cvc">CVC de prueba</Label>
                <Input
                  id="sim-cvc"
                  value={cvc}
                  onChange={(e) =>
                    setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="424"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="sim-pin">
                  Contraseña / PIN de confirmación (simulación 3D-Secure)
                </Label>
                <div className="relative">
                  <Input
                    id="sim-pin"
                    type={showPin ? "text" : "password"}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Ej. 1234 (clave ficticia de prueba)"
                    autoComplete="new-password"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? "Ocultar clave" : "Mostrar clave"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPin ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Solo valida la confirmación simulada y nunca se almacena. No
                  uses contraseñas reales.
                </p>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="sim-email">
                  Correo para recibir la alerta de pago
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="sim-email"
                    type="email"
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className="pl-9"
                    required
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {emailProvider
                    ? `Servicio de correo ${emailProvider} detectado: se enviará la alerta real a este correo.`
                    : "Se generará la alerta en la campana de OMNIFY y la vista previa aquí. (Opcional: configura BREVO_API_KEY y BREVO_SENDER_EMAIL gratis en Vercel para enviarlo a cualquier correo real)."}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300"
              >
                <XCircle className="mt-0.5 size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={submitting || selectedPlanId === "free"}
              className="w-full gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Procesando pago simulado...
                </>
              ) : (
                <>
                  <ShieldCheck className="size-4" />
                  Confirmar suscripción simulada ({formatMxn(selectedPrice)} ·
                  $0.00 real)
                </>
              )}
            </Button>
          </form>
        </GlassPanel>

        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-slate-900 via-violet-950 to-indigo-950 p-6 text-white shadow-xl">
            <div className="absolute -top-12 -right-12 size-40 rounded-full bg-fuchsia-500/25 blur-2xl" />
            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase">
                  MODO DEMO · SIN CARGO
                </span>
                <span className="font-mono text-xs font-semibold tracking-widest text-white/80">
                  {cardBrandLabel}
                </span>
              </div>

              <div className="font-mono text-lg tracking-[0.2em] sm:text-xl">
                {cardNumber || "4242 4242 4242 4242"}
              </div>

              <div className="flex items-end justify-between text-xs">
                <div>
                  <p className="text-[10px] tracking-wider text-white/60 uppercase">
                    Titular
                  </p>
                  <p className="mt-0.5 font-medium uppercase">
                    {cardHolder || "ESTUDIANTE OMNIFY"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-wider text-white/60 uppercase">
                    Vence
                  </p>
                  <p className="mt-0.5 font-mono">{expiry || "12/29"}</p>
                </div>
              </div>
            </div>
          </div>

          <GlassPanel className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                3. Alerta de correo y comprobante
              </h3>
              {receiptHtml && (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="gap-1.5"
                  onClick={handleDownloadReceipt}
                >
                  <Download className="size-3.5" />
                  Descargar HTML
                </Button>
              )}
            </div>

            {emailStatus ? (
              <div className="space-y-3">
                <div
                  className={cn(
                    "flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed",
                    emailStatus.sent
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                  )}
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <span>{emailStatus.note}</span>
                </div>

                {receiptHtml && (
                  <div className="overflow-hidden rounded-xl border border-foreground/10">
                    <iframe
                      title="Vista previa del correo de confirmación simulado"
                      sandbox=""
                      srcDoc={receiptHtml}
                      className="h-80 w-full bg-[#0b0d17]"
                    />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Al confirmar el formulario, aquí verás el comprobante del pago
                simulado, se agregará una alerta en tu campana de notificaciones
                y (si configuras <code>BREVO_API_KEY</code> y{" "}
                <code>BREVO_SENDER_EMAIL</code>) se enviará a cualquier correo
                real.
              </p>
            )}
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}
