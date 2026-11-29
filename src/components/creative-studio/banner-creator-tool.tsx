"use client"

import { useEffect, useRef, useState } from "react"
import { Download, ImagePlus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  downloadCanvas,
  drawCoverImage,
  drawDecorativeGrid,
  drawGlowOrb,
  drawRoundedRect,
  fillAngledGradient,
  wrapCanvasText,
} from "@/lib/creative-studio/canvas-export"
import { cn } from "@/lib/utils"

interface BannerSize {
  id: string
  label: string
  width: number
  height: number
}

const BANNER_SIZES: BannerSize[] = [
  { id: "og", label: "Web / Open Graph (1200×630)", width: 1200, height: 630 },
  { id: "x", label: "Header X / Twitter (1500×500)", width: 1500, height: 500 },
  { id: "linkedin", label: "Portada LinkedIn (1584×396)", width: 1584, height: 396 },
  { id: "youtube", label: "Banner YouTube (1920×1080)", width: 1920, height: 1080 },
  { id: "square", label: "Post Cuadrado (1080×1080)", width: 1080, height: 1080 },
]

const THEME_PRESETS = [
  { id: "omnify", name: "OMNIFY", c1: "#070915", c2: "#3b1d7a", accent: "#22d3ee", text: "#ffffff" },
  { id: "neon", name: "Azul Neón", c1: "#050b1f", c2: "#1d4ed8", accent: "#38bdf8", text: "#ffffff" },
  { id: "sunset", name: "Atardecer", c1: "#1f0a24", c2: "#be185d", accent: "#fb923c", text: "#ffffff" },
  { id: "emerald", name: "Esmeralda", c1: "#041615", c2: "#0f766e", accent: "#34d399", text: "#ffffff" },
  { id: "clean", name: "Claro Pro", c1: "#f5f6fb", c2: "#e0e7ff", accent: "#7c3aed", text: "#0d1020" },
]

export function BannerCreatorTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [sizeId, setSizeId] = useState("og")
  const [badge, setBadge] = useState("OMNIFY · CREATIVE STUDIO")
  const [title, setTitle] = useState("Diseña banners profesionales en segundos")
  const [subtitle, setSubtitle] = useState(
    "Personaliza dimensiones, colores, tipografía y exporta en alta resolución."
  )
  const [ctaText, setCtaText] = useState("Explorar plataforma")
  const [align, setAlign] = useState<"left" | "center">("left")
  const [pattern, setPattern] = useState<"grid-glow" | "glow" | "clean">(
    "grid-glow"
  )

  const [color1, setColor1] = useState(THEME_PRESETS[0].c1)
  const [color2, setColor2] = useState(THEME_PRESETS[0].c2)
  const [accent, setAccent] = useState(THEME_PRESETS[0].accent)
  const [textColor, setTextColor] = useState(THEME_PRESETS[0].text)
  const [angle, setAngle] = useState(125)
  const [overlayOpacity, setOverlayOpacity] = useState(55)
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null)

  const activeSize =
    BANNER_SIZES.find((item) => item.id === sizeId) ?? BANNER_SIZES[0]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const { width, height } = activeSize
    canvas.width = width
    canvas.height = height

    // 1. Fondo degradado o imagen subida
    fillAngledGradient(ctx, width, height, angle, [
      { offset: 0, color: color1 },
      { offset: 1, color: color2 },
    ])

    if (bgImage) {
      drawCoverImage(ctx, bgImage, 0, 0, width, height)
      ctx.fillStyle = `rgba(5, 6, 15, ${overlayOpacity / 100})`
      ctx.fillRect(0, 0, width, height)
    }

    // 2. Patrón decorativo
    if (pattern === "grid-glow" || pattern === "glow") {
      drawGlowOrb(ctx, width * 0.85, height * 0.2, Math.max(width, height) * 0.42, `${accent}44`)
      drawGlowOrb(ctx, width * 0.15, height * 0.85, Math.max(width, height) * 0.35, "#8b5cf638")
    }
    if (pattern === "grid-glow") {
      const isLightText = textColor.toLowerCase() === "#ffffff"
      drawDecorativeGrid(ctx, width, height, 48, isLightText ? 0.06 : 0.04)
    }

    // 3. Layout y escalado tipográfico proporcional
    const scale = Math.min(width / 1200, height / 630)
    const padX = Math.round(width * 0.075)
    const maxTextWidth = align === "center" ? width * 0.78 : width * 0.72
    const anchorX = align === "center" ? width / 2 : padX

    const badgeFontSize = Math.max(14, Math.round(18 * Math.max(0.75, scale)))
    const titleFontSize = Math.max(30, Math.round(62 * Math.max(0.65, scale)))
    const subFontSize = Math.max(16, Math.round(25 * Math.max(0.7, scale)))
    const ctaFontSize = Math.max(15, Math.round(20 * Math.max(0.75, scale)))

    ctx.textAlign = align
    ctx.textBaseline = "top"

    // Precalcula altura total para centrar verticalmente el contenido
    ctx.font = `700 ${titleFontSize}px system-ui, -apple-system, sans-serif`
    const titleLines = wrapCanvasText(ctx, title, maxTextWidth, 3)

    ctx.font = `400 ${subFontSize}px system-ui, -apple-system, sans-serif`
    const subLines = subtitle.trim()
      ? wrapCanvasText(ctx, subtitle, maxTextWidth, 2)
      : []

    const badgeH = badge.trim() ? badgeFontSize + 20 : 0
    const titleH = titleLines.length * titleFontSize * 1.14
    const subH = subLines.length * subFontSize * 1.4
    const ctaH = ctaText.trim() ? ctaFontSize + 26 : 0

    const gap1 = badgeH ? 22 * Math.max(0.65, scale) : 0
    const gap2 = subH ? 18 * Math.max(0.65, scale) : 0
    const gap3 = ctaH ? 28 * Math.max(0.65, scale) : 0

    const totalH = badgeH + gap1 + titleH + gap2 + subH + gap3 + ctaH
    let cursorY = Math.max(32, (height - totalH) / 2)

    // Badge
    if (badge.trim()) {
      ctx.font = `600 ${badgeFontSize}px system-ui, -apple-system, sans-serif`
      const textW = ctx.measureText(badge.trim()).width
      const pillW = textW + 32
      const pillH = badgeH
      const pillX = align === "center" ? anchorX - pillW / 2 : anchorX

      ctx.save()
      drawRoundedRect(ctx, pillX, cursorY, pillW, pillH, pillH / 2)
      ctx.fillStyle = `${accent}26`
      ctx.fill()
      ctx.strokeStyle = `${accent}88`
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.fillStyle = accent
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(badge.trim(), pillX + pillW / 2, cursorY + pillH / 2)
      ctx.restore()

      cursorY += pillH + gap1
    }

    // Título
    ctx.textAlign = align
    ctx.textBaseline = "top"
    ctx.fillStyle = textColor
    ctx.font = `700 ${titleFontSize}px system-ui, -apple-system, sans-serif`
    for (const line of titleLines) {
      ctx.fillText(line, anchorX, cursorY)
      cursorY += titleFontSize * 1.14
    }

    // Subtítulo
    if (subLines.length > 0) {
      cursorY += gap2
      ctx.save()
      ctx.globalAlpha = 0.8
      ctx.fillStyle = textColor
      ctx.font = `400 ${subFontSize}px system-ui, -apple-system, sans-serif`
      for (const line of subLines) {
        ctx.fillText(line, anchorX, cursorY)
        cursorY += subFontSize * 1.4
      }
      ctx.restore()
    }

    // Botón CTA
    if (ctaText.trim()) {
      cursorY += gap3
      ctx.font = `600 ${ctaFontSize}px system-ui, -apple-system, sans-serif`
      const btnTextW = ctx.measureText(ctaText.trim()).width
      const btnW = btnTextW + 44
      const btnH = ctaH
      const btnX = align === "center" ? anchorX - btnW / 2 : anchorX

      ctx.save()
      drawRoundedRect(ctx, btnX, cursorY, btnW, btnH, 12)
      ctx.fillStyle = accent
      ctx.fill()
      ctx.fillStyle = "#070915"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(ctaText.trim(), btnX + btnW / 2, cursorY + btnH / 2)
      ctx.restore()
    }
  }, [
    accent,
    activeSize,
    align,
    angle,
    badge,
    bgImage,
    color1,
    color2,
    ctaText,
    overlayOpacity,
    pattern,
    subtitle,
    textColor,
    title,
  ])

  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        setBgImage(img)
        toast.success("Imagen de fondo cargada.")
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  }

  function handleExport(format: "png" | "jpeg") {
    const canvas = canvasRef.current
    if (!canvas) return
    downloadCanvas(
      canvas,
      `omnify-banner-${activeSize.id}.${format}`,
      format === "png" ? "image/png" : "image/jpeg",
      0.94
    )
    toast.success(`Banner exportado en ${format.toUpperCase()}.`)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(320px,0.95fr)_minmax(0,1.45fr)]">
      <GlassPanel className="space-y-5 p-5">
        <div className="space-y-1.5">
          <Label htmlFor="banner-size">Formato y dimensiones</Label>
          <select
            id="banner-size"
            value={sizeId}
            onChange={(event) => setSizeId(event.target.value)}
            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {BANNER_SIZES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="banner-badge">Etiqueta superior</Label>
            <Input
              id="banner-badge"
              value={badge}
              onChange={(event) => setBadge(event.target.value)}
              placeholder="Ej. LANZAMIENTO"
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="banner-title">Título principal</Label>
            <Input
              id="banner-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Título de tu banner"
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="banner-subtitle">Subtítulo</Label>
            <Input
              id="banner-subtitle"
              value={subtitle}
              onChange={(event) => setSubtitle(event.target.value)}
              placeholder="Descripción breve opcional"
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="banner-cta">Botón CTA (opcional)</Label>
            <Input
              id="banner-cta"
              value={ctaText}
              onChange={(event) => setCtaText(event.target.value)}
              placeholder="Ej. Comenzar ahora"
              className="h-9"
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-foreground/10 pt-4">
          <Label>Estilos predefinidos</Label>
          <div className="flex flex-wrap gap-1.5">
            {THEME_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setColor1(preset.c1)
                  setColor2(preset.c2)
                  setAccent(preset.accent)
                  setTextColor(preset.text)
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-foreground/10 bg-foreground/[0.03] px-2.5 py-1.5 text-xs font-medium hover:border-foreground/25"
              >
                <span
                  className="size-3 rounded-full"
                  style={{
                    background: `linear-gradient(120deg, ${preset.c2}, ${preset.accent})`,
                  }}
                />
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="space-y-1">
            <Label htmlFor="banner-c1" className="text-xs">Fondo 1</Label>
            <input
              id="banner-c1"
              type="color"
              value={color1}
              onChange={(event) => setColor1(event.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-input bg-transparent p-1"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="banner-c2" className="text-xs">Fondo 2</Label>
            <input
              id="banner-c2"
              type="color"
              value={color2}
              onChange={(event) => setColor2(event.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-input bg-transparent p-1"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="banner-accent" className="text-xs">Acento</Label>
            <input
              id="banner-accent"
              type="color"
              value={accent}
              onChange={(event) => setAccent(event.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-input bg-transparent p-1"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="banner-text" className="text-xs">Texto</Label>
            <input
              id="banner-text"
              type="color"
              value={textColor}
              onChange={(event) => setTextColor(event.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-input bg-transparent p-1"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Alineación</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {(["left", "center"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAlign(option)}
                  className={cn(
                    "rounded-lg border py-1.5 text-xs font-medium",
                    align === option
                      ? "border-fuchsia-500/45 bg-fuchsia-500/15"
                      : "border-foreground/10 text-muted-foreground"
                  )}
                >
                  {option === "left" ? "Izquierda" : "Centro"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Decoración</Label>
            <select
              value={pattern}
              onChange={(event) =>
                setPattern(event.target.value as "grid-glow" | "glow" | "clean")
              }
              className="flex h-8 w-full rounded-lg border border-input bg-background px-2 text-xs outline-none"
            >
              <option value="grid-glow">Retícula + halos</option>
              <option value="glow">Solo halos</option>
              <option value="clean">Limpio</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 border-t border-foreground/10 pt-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="banner-angle" className="text-xs">
              Ángulo degradado ({angle}°)
            </Label>
          </div>
          <input
            id="banner-angle"
            type="range"
            min={0}
            max={360}
            value={angle}
            onChange={(event) => setAngle(Number(event.target.value))}
            className="w-full accent-brand-violet"
          />
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 gap-1.5"
            >
              <ImagePlus className="size-4" />
              {bgImage ? "Cambiar fondo" : "Subir imagen de fondo"}
            </Button>
            {bgImage && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setBgImage(null)}
                aria-label="Quitar imagen de fondo"
              >
                <Trash2 className="size-4 text-muted-foreground" />
              </Button>
            )}
          </div>
          {bgImage && (
            <div className="space-y-1">
              <Label htmlFor="banner-overlay" className="text-xs">
                Oscurecimiento de fondo ({overlayOpacity}%)
              </Label>
              <input
                id="banner-overlay"
                type="range"
                min={0}
                max={85}
                value={overlayOpacity}
                onChange={(event) =>
                  setOverlayOpacity(Number(event.target.value))
                }
                className="w-full accent-brand-violet"
              />
            </div>
          )}
        </div>
      </GlassPanel>

      <GlassPanel className="flex flex-col justify-between gap-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Vista previa en alta resolución</h2>
            <p className="font-mono text-xs text-muted-foreground">
              {activeSize.width} × {activeSize.height} px
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => handleExport("png")}
              className="gap-1.5"
            >
              <Download className="size-4" />
              Descargar PNG
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleExport("jpeg")}
              className="gap-1.5"
            >
              <Download className="size-4" />
              JPEG
            </Button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center rounded-xl border border-foreground/10 bg-[#070915] p-4">
          <canvas
            ref={canvasRef}
            className="max-h-[30rem] w-full rounded-lg object-contain shadow-2xl"
          />
        </div>
      </GlassPanel>
    </div>
  )
}
