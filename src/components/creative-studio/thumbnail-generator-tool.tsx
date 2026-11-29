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

type ThumbLayout = "impact" | "centered" | "split"

const THUMB_PRESETS = [
  { name: "OMNIFY", bg1: "#070915", bg2: "#3b1d7a", accent: "#22d3ee", highlight: "#8b5cf6" },
  { name: "YouTube Rojo", bg1: "#14060a", bg2: "#7f1d1d", accent: "#facc15", highlight: "#ef4444" },
  { name: "Cian Tech", bg1: "#04121f", bg2: "#0369a1", accent: "#38bdf8", highlight: "#22d3ee" },
  { name: "Ámbar Pro", bg1: "#181005", bg2: "#92400e", accent: "#fbbf24", highlight: "#f97316" },
  { name: "Esmeralda", bg1: "#041612", bg2: "#065f46", accent: "#34d399", highlight: "#10b981" },
]

export function ThumbnailGeneratorTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [layout, setLayout] = useState<ThumbLayout>("impact")
  const [tag, setTag] = useState("TUTORIAL 2026")
  const [headline, setHeadline] = useState("CREA TU PLATAFORMA WEB")
  const [highlightWord, setHighlightWord] = useState("EN MINUTOS")
  const [footerNote, setFooterNote] = useState("OMNIFY · Creative Studio")
  const [durationPill, setDurationPill] = useState("12:45")
  const [headlineSize, setHeadlineSize] = useState(74)

  const [bg1, setBg1] = useState(THUMB_PRESETS[0].bg1)
  const [bg2, setBg2] = useState(THUMB_PRESETS[0].bg2)
  const [accent, setAccent] = useState(THUMB_PRESETS[0].accent)
  const [highlight, setHighlight] = useState(THUMB_PRESETS[0].highlight)
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(
    null
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = 1280
    const height = 720
    canvas.width = width
    canvas.height = height

    // 1. Fondo HD 1280x720
    fillAngledGradient(ctx, width, height, 130, [
      { offset: 0, color: bg1 },
      { offset: 1, color: bg2 },
    ])

    if (uploadedImage && layout !== "split") {
      drawCoverImage(ctx, uploadedImage, 0, 0, width, height)
      const shade = ctx.createLinearGradient(0, 0, width, 0)
      shade.addColorStop(0, "rgba(5, 6, 15, 0.88)")
      shade.addColorStop(0.65, "rgba(5, 6, 15, 0.55)")
      shade.addColorStop(1, "rgba(5, 6, 15, 0.35)")
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, width, height)
    }

    drawGlowOrb(ctx, 180, 140, 360, `${highlight}44`)
    drawGlowOrb(ctx, 1100, 580, 400, `${accent}3b`)
    drawDecorativeGrid(ctx, width, height, 52, 0.06)

    // Panel derecho en modo "split" o "impact"
    if (layout === "split") {
      ctx.save()
      drawRoundedRect(ctx, 730, 56, 494, 608, 28)
      ctx.clip()
      if (uploadedImage) {
        drawCoverImage(ctx, uploadedImage, 730, 56, 494, 608)
      } else {
        fillAngledGradient(ctx, width, height, 45, [
          { offset: 0, color: highlight },
          { offset: 1, color: accent },
        ])
        ctx.fillStyle = "rgba(5, 6, 15, 0.28)"
        ctx.fillRect(730, 56, 494, 608)
        ctx.fillStyle = "#ffffff"
        ctx.font = "700 42px system-ui, sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("16:9 HD", 977, 340)
        ctx.font = "500 22px system-ui, sans-serif"
        ctx.globalAlpha = 0.85
        ctx.fillText("Sube una imagen aquí", 977, 395)
      }
      ctx.restore()

      ctx.save()
      drawRoundedRect(ctx, 730, 56, 494, 608, 28)
      ctx.strokeStyle = `${accent}88`
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.restore()
    }

    // 2. Tipografía y bloques de alto impacto
    const isCentered = layout === "centered"
    const padX = 76
    const maxW = layout === "split" ? 610 : isCentered ? 1040 : 860
    const anchorX = isCentered ? width / 2 : padX

    let cursorY = isCentered ? 140 : 115

    // Etiqueta superior
    if (tag.trim()) {
      ctx.font = "800 22px system-ui, -apple-system, sans-serif"
      const tagText = tag.trim().toUpperCase()
      const tagW = ctx.measureText(tagText).width + 40
      const tagH = 44
      const tagX = isCentered ? anchorX - tagW / 2 : anchorX

      ctx.save()
      drawRoundedRect(ctx, tagX, cursorY, tagW, tagH, 10)
      ctx.fillStyle = accent
      ctx.fill()
      ctx.fillStyle = "#070915"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(tagText, tagX + tagW / 2, cursorY + tagH / 2 + 1)
      ctx.restore()

      cursorY += tagH + 34
    }

    // Titular principal
    ctx.save()
    ctx.textAlign = isCentered ? "center" : "left"
    ctx.textBaseline = "top"
    ctx.font = `900 ${headlineSize}px system-ui, -apple-system, sans-serif`
    ctx.fillStyle = "#ffffff"
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)"
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 6

    const lines = wrapCanvasText(ctx, headline || "TU TITULAR AQUÍ", maxW, 3)
    for (const line of lines) {
      ctx.fillText(line, anchorX, cursorY)
      cursorY += headlineSize * 1.12
    }
    ctx.restore()

    // Palabra / frase destacada con caja de color
    if (highlightWord.trim()) {
      cursorY += 14
      const hiSize = Math.round(headlineSize * 0.82)
      ctx.font = `900 ${hiSize}px system-ui, -apple-system, sans-serif`
      const text = highlightWord.trim()
      const boxW = Math.min(maxW, ctx.measureText(text).width + 44)
      const boxH = hiSize + 24
      const boxX = isCentered ? anchorX - boxW / 2 : anchorX

      ctx.save()
      drawRoundedRect(ctx, boxX, cursorY, boxW, boxH, 14)
      ctx.fillStyle = highlight
      ctx.fill()
      ctx.fillStyle = "#ffffff"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(text, boxX + boxW / 2, cursorY + boxH / 2 + 2, boxW - 24)
      ctx.restore()
    }

    // Pie de marca izquierda
    if (footerNote.trim()) {
      ctx.save()
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)"
      ctx.font = "600 22px system-ui, sans-serif"
      ctx.textAlign = "left"
      ctx.textBaseline = "bottom"
      ctx.fillText(footerNote.trim(), padX, height - 48)
      ctx.restore()
    }

    // Insignia de duración esquina inferior derecha
    if (durationPill.trim()) {
      ctx.save()
      ctx.font = "700 24px ui-monospace, monospace"
      const pillText = durationPill.trim()
      const pillW = ctx.measureText(pillText).width + 32
      const pillH = 44
      const pillX = width - padX - pillW
      const pillY = height - 42 - pillH

      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 10)
      ctx.fillStyle = "rgba(5, 6, 15, 0.84)"
      ctx.fill()
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)"
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.fillStyle = "#ffffff"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(pillText, pillX + pillW / 2, pillY + pillH / 2 + 1)
      ctx.restore()
    }
  }, [
    accent,
    bg1,
    bg2,
    durationPill,
    footerNote,
    headline,
    headlineSize,
    highlight,
    highlightWord,
    layout,
    tag,
    uploadedImage,
  ])

  function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        setUploadedImage(img)
        toast.success("Imagen aplicada a la miniatura.")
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
      `omnify-miniatura-1280x720.${format}`,
      format === "png" ? "image/png" : "image/jpeg",
      0.95
    )
    toast.success(`Miniatura 1280×720 descargada en ${format.toUpperCase()}.`)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(320px,0.95fr)_minmax(0,1.45fr)]">
      <GlassPanel className="space-y-4 p-5">
        <div className="space-y-1.5">
          <Label className="text-xs">Composición</Label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "impact", label: "Impacto" },
                { id: "centered", label: "Centrado" },
                { id: "split", label: "Dividido" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLayout(item.id)}
                className={cn(
                  "rounded-lg border py-1.5 text-xs font-medium",
                  layout === item.id
                    ? "border-fuchsia-500/45 bg-fuchsia-500/15"
                    : "border-foreground/10 text-muted-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="thumb-tag">Etiqueta superior</Label>
            <Input
              id="thumb-tag"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              placeholder="Ej. NUEVO · GUÍA"
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="thumb-headline">Titular principal</Label>
            <Input
              id="thumb-headline"
              value={headline}
              onChange={(event) => setHeadline(event.target.value)}
              placeholder="Título llamativo"
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="thumb-highlight">Frase destacada (con caja)</Label>
            <Input
              id="thumb-highlight"
              value={highlightWord}
              onChange={(event) => setHighlightWord(event.target.value)}
              placeholder="Ej. PASO A PASO"
              className="h-9"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="thumb-footer">Pie / canal</Label>
              <Input
                id="thumb-footer"
                value={footerNote}
                onChange={(event) => setFooterNote(event.target.value)}
                placeholder="Tu canal"
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="thumb-duration">Duración / insignia</Label>
              <Input
                id="thumb-duration"
                value={durationPill}
                onChange={(event) => setDurationPill(event.target.value)}
                placeholder="10:00"
                className="h-9 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-foreground/10 pt-3">
          <Label htmlFor="thumb-size" className="text-xs">
            Tamaño del titular ({headlineSize}px)
          </Label>
          <input
            id="thumb-size"
            type="range"
            min={48}
            max={96}
            value={headlineSize}
            onChange={(event) => setHeadlineSize(Number(event.target.value))}
            className="w-full accent-brand-violet"
          />
        </div>

        <div className="space-y-2 border-t border-foreground/10 pt-3">
          <Label className="text-xs">Paletas de alto impacto</Label>
          <div className="flex flex-wrap gap-1.5">
            {THUMB_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setBg1(preset.bg1)
                  setBg2(preset.bg2)
                  setAccent(preset.accent)
                  setHighlight(preset.highlight)
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-foreground/10 bg-foreground/[0.03] px-2.5 py-1.5 text-xs font-medium hover:border-foreground/25"
              >
                <span
                  className="size-3 rounded-full"
                  style={{
                    background: `linear-gradient(120deg, ${preset.highlight}, ${preset.accent})`,
                  }}
                />
                {preset.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-1">
            <input
              type="color"
              value={bg1}
              onChange={(event) => setBg1(event.target.value)}
              aria-label="Color fondo 1"
              className="h-8 w-full cursor-pointer rounded border border-input bg-transparent p-0.5"
            />
            <input
              type="color"
              value={bg2}
              onChange={(event) => setBg2(event.target.value)}
              aria-label="Color fondo 2"
              className="h-8 w-full cursor-pointer rounded border border-input bg-transparent p-0.5"
            />
            <input
              type="color"
              value={accent}
              onChange={(event) => setAccent(event.target.value)}
              aria-label="Color etiqueta"
              className="h-8 w-full cursor-pointer rounded border border-input bg-transparent p-0.5"
            />
            <input
              type="color"
              value={highlight}
              onChange={(event) => setHighlight(event.target.value)}
              aria-label="Color caja destacada"
              className="h-8 w-full cursor-pointer rounded border border-input bg-transparent p-0.5"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-foreground/10 pt-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 gap-1.5"
          >
            <ImagePlus className="size-4" />
            {uploadedImage ? "Cambiar imagen" : "Añadir imagen"}
          </Button>
          {uploadedImage && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setUploadedImage(null)}
              aria-label="Quitar imagen"
            >
              <Trash2 className="size-4 text-muted-foreground" />
            </Button>
          )}
        </div>
      </GlassPanel>

      <GlassPanel className="flex flex-col justify-between gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Vista previa HD 16:9</h2>
            <p className="font-mono text-xs text-muted-foreground">
              1280 × 720 px · Lista para YouTube y publicaciones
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
              PNG HD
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
            className="aspect-video w-full rounded-lg object-contain shadow-2xl"
          />
        </div>
      </GlassPanel>
    </div>
  )
}
