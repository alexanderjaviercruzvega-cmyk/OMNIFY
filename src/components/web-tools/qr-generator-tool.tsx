"use client"

import { useEffect, useMemo, useState } from "react"
import QRCode from "qrcode"
import { Copy, Download, RotateCcw, Wifi } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

type QrMode = "text" | "wifi" | "email" | "phone"
type ErrorLevel = "L" | "M" | "Q" | "H"

function escapeWifiField(value: string) {
  return value.replace(/([\\;,:"])/g, "\\$1")
}

export function QrGeneratorTool() {
  const [mode, setMode] = useState<QrMode>("text")
  const [text, setText] = useState("https://omnify-lemon.vercel.app")
  const [wifiSsid, setWifiSsid] = useState("")
  const [wifiPassword, setWifiPassword] = useState("")
  const [wifiSecurity, setWifiSecurity] = useState<"WPA" | "WEP" | "nopass">(
    "WPA"
  )
  const [emailTo, setEmailTo] = useState("")
  const [emailSubject, setEmailSubject] = useState("")
  const [phone, setPhone] = useState("")

  const [size, setSize] = useState(512)
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>("M")
  const [darkColor, setDarkColor] = useState("#0b0e20")
  const [lightColor, setLightColor] = useState("#ffffff")

  const [pngDataUrl, setPngDataUrl] = useState<string>("")
  const [svgMarkup, setSvgMarkup] = useState<string>("")
  const [qrError, setQrError] = useState<string | null>(null)

  const payload = useMemo(() => {
    if (mode === "text") return text.trim()
    if (mode === "wifi") {
      if (!wifiSsid.trim()) return ""
      return `WIFI:T:${wifiSecurity};S:${escapeWifiField(wifiSsid.trim())};P:${escapeWifiField(wifiPassword)};;`
    }
    if (mode === "email") {
      if (!emailTo.trim()) return ""
      const subject = emailSubject.trim()
      return subject
        ? `mailto:${emailTo.trim()}?subject=${encodeURIComponent(subject)}`
        : `mailto:${emailTo.trim()}`
    }
    const cleanPhone = phone.trim()
    return cleanPhone ? `tel:${cleanPhone}` : ""
  }, [emailSubject, emailTo, mode, phone, text, wifiPassword, wifiSecurity, wifiSsid])

  useEffect(() => {
    let cancelled = false

    async function renderQr() {
      if (!payload) {
        setPngDataUrl("")
        setSvgMarkup("")
        setQrError(null)
        return
      }

      try {
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(payload, {
            width: size,
            margin: 2,
            errorCorrectionLevel: errorLevel,
            color: { dark: darkColor, light: lightColor },
          }),
          QRCode.toString(payload, {
            type: "svg",
            margin: 2,
            errorCorrectionLevel: errorLevel,
            color: { dark: darkColor, light: lightColor },
          }),
        ])
        if (!cancelled) {
          setPngDataUrl(dataUrl)
          setSvgMarkup(svg)
          setQrError(null)
        }
      } catch {
        if (!cancelled) {
          setQrError(
            "El contenido es demasiado largo o no se pudo codificar en QR."
          )
        }
      }
    }

    void renderQr()
    return () => {
      cancelled = true
    }
  }, [darkColor, errorLevel, lightColor, payload, size])

  function downloadPng() {
    if (!pngDataUrl) return
    const link = document.createElement("a")
    link.href = pngDataUrl
    link.download = `omnify-qr-${size}px.png`
    link.click()
    toast.success("Código QR descargado en PNG.")
  }

  function downloadSvg() {
    if (!svgMarkup) return
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "omnify-qr.svg"
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Código QR descargado en SVG.")
  }

  async function copyPayload() {
    if (!payload) return
    try {
      await navigator.clipboard.writeText(payload)
      toast.success("Contenido del QR copiado.")
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  function resetColors() {
    setDarkColor("#0b0e20")
    setLightColor("#ffffff")
  }

  const sameColors = darkColor.toLowerCase() === lightColor.toLowerCase()

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,1fr)]">
      <GlassPanel className="space-y-6 p-5 sm:p-6">
        <div className="space-y-3">
          <Label>Tipo de contenido</Label>
          <Tabs
            value={mode}
            onValueChange={(value) => setMode(value as QrMode)}
          >
            <TabsList className="flex-wrap">
              <TabsTrigger value="text">Texto / URL</TabsTrigger>
              <TabsTrigger value="wifi">
                <Wifi className="size-3.5" />
                Wi-Fi
              </TabsTrigger>
              <TabsTrigger value="email">Correo</TabsTrigger>
              <TabsTrigger value="phone">Teléfono</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {mode === "text" && (
          <div className="space-y-2">
            <Label htmlFor="qr-text">Enlace o texto</Label>
            <Textarea
              id="qr-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="https://tu-sitio.com o cualquier texto..."
              className="min-h-28"
            />
          </div>
        )}

        {mode === "wifi" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="wifi-ssid">Nombre de la red (SSID)</Label>
              <Input
                id="wifi-ssid"
                value={wifiSsid}
                onChange={(event) => setWifiSsid(event.target.value)}
                placeholder="MiRedWiFi"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wifi-security">Seguridad</Label>
              <select
                id="wifi-security"
                value={wifiSecurity}
                onChange={(event) =>
                  setWifiSecurity(event.target.value as "WPA" | "WEP" | "nopass")
                }
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Abierta (sin contraseña)</option>
              </select>
            </div>
            {wifiSecurity !== "nopass" && (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="wifi-password">Contraseña de la red</Label>
                <Input
                  id="wifi-password"
                  type="text"
                  value={wifiPassword}
                  onChange={(event) => setWifiPassword(event.target.value)}
                  placeholder="Clave del Wi-Fi"
                  className="h-10"
                />
              </div>
            )}
          </div>
        )}

        {mode === "email" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="qr-email">Destinatario</Label>
              <Input
                id="qr-email"
                type="email"
                value={emailTo}
                onChange={(event) => setEmailTo(event.target.value)}
                placeholder="contacto@dominio.com"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="qr-subject">Asunto (opcional)</Label>
              <Input
                id="qr-subject"
                value={emailSubject}
                onChange={(event) => setEmailSubject(event.target.value)}
                placeholder="Consulta desde OMNIFY"
                className="h-10"
              />
            </div>
          </div>
        )}

        {mode === "phone" && (
          <div className="space-y-2">
            <Label htmlFor="qr-phone">Número de teléfono</Label>
            <Input
              id="qr-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+52 55 1234 5678"
              className="h-10"
            />
          </div>
        )}

        <div className="grid gap-4 border-t border-foreground/10 pt-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="qr-size">Resolución PNG</Label>
            <select
              id="qr-size"
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value={256}>256 × 256 px</option>
              <option value={512}>512 × 512 px</option>
              <option value={1024}>1024 × 1024 px</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-ec">Corrección de errores</Label>
            <select
              id="qr-ec"
              value={errorLevel}
              onChange={(event) =>
                setErrorLevel(event.target.value as ErrorLevel)
              }
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="L">Baja (7%)</option>
              <option value="M">Media (15% · Recomendada)</option>
              <option value="Q">Alta (25%)</option>
              <option value="H">Máxima (30%)</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qr-dark">Color del código</Label>
            <div className="flex items-center gap-2">
              <input
                id="qr-dark"
                type="color"
                value={darkColor}
                onChange={(event) => setDarkColor(event.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-input bg-transparent p-1"
              />
              <Input
                value={darkColor}
                onChange={(event) => setDarkColor(event.target.value)}
                className="h-10 font-mono text-xs uppercase"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="qr-light">Color de fondo</Label>
              <button
                type="button"
                onClick={resetColors}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" />
                Restablecer
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="qr-light"
                type="color"
                value={lightColor}
                onChange={(event) => setLightColor(event.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-input bg-transparent p-1"
              />
              <Input
                value={lightColor}
                onChange={(event) => setLightColor(event.target.value)}
                className="h-10 font-mono text-xs uppercase"
              />
            </div>
          </div>
        </div>

        {sameColors && (
          <p
            role="alert"
            className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200"
          >
            El color del código y el fondo son iguales; usa colores con alto
            contraste para que la cámara pueda escanearlo.
          </p>
        )}
      </GlassPanel>

      <GlassPanel className="flex flex-col items-center justify-between gap-5 p-6 text-center">
        <div className="space-y-1">
          <h2 className="font-semibold">Vista previa en tiempo real</h2>
          <p className="text-xs text-muted-foreground">
            Escaneable directamente desde cualquier cámara móvil.
          </p>
        </div>

        <div className="flex aspect-square w-full max-w-64 items-center justify-center rounded-2xl border border-foreground/10 bg-background/60 p-4">
          {qrError ? (
            <p className="text-xs text-destructive">{qrError}</p>
          ) : pngDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pngDataUrl}
              alt="Código QR generado"
              className="size-full rounded-lg object-contain"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Escribe un enlace o texto para generar el código QR.
            </p>
          )}
        </div>

        <div className="flex w-full flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              onClick={downloadPng}
              disabled={!pngDataUrl}
              className="gap-1.5"
            >
              <Download className="size-4" />
              PNG
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={downloadSvg}
              disabled={!svgMarkup}
              className="gap-1.5"
            >
              <Download className="size-4" />
              SVG
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={copyPayload}
            disabled={!payload}
            className="gap-1.5"
          >
            <Copy className="size-3.5" />
            Copiar contenido codificado
          </Button>
        </div>
      </GlassPanel>
    </div>
  )
}
