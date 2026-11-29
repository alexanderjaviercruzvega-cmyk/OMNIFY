"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  Download,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  RotateCcw,
  RotateCw,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  downloadCanvas,
  drawDecorativeGrid,
  drawGlowOrb,
  fillAngledGradient,
} from "@/lib/creative-studio/canvas-export"
import { cn } from "@/lib/utils"

interface Adjustments {
  brightness: number
  contrast: number
  saturation: number
  blur: number
  grayscale: number
  sepia: number
}

type AspectCrop = "original" | "1:1" | "16:9" | "4:3" | "4:5"
type ExportFormat = "png" | "jpeg" | "webp"

const DEFAULT_ADJUSTMENTS: Adjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  grayscale: 0,
  sepia: 0,
}

const FILTER_PRESETS: Array<{ name: string; values: Adjustments }> = [
  { name: "Original", values: DEFAULT_ADJUSTMENTS },
  {
    name: "Vívido",
    values: { brightness: 106, contrast: 118, saturation: 138, blur: 0, grayscale: 0, sepia: 0 },
  },
  {
    name: "Cinemático",
    values: { brightness: 96, contrast: 122, saturation: 85, blur: 0, grayscale: 0, sepia: 14 },
  },
  {
    name: "Blanco y negro",
    values: { brightness: 102, contrast: 120, saturation: 0, blur: 0, grayscale: 100, sepia: 0 },
  },
  {
    name: "Vintage",
    values: { brightness: 104, contrast: 94, saturation: 82, blur: 0, grayscale: 0, sepia: 55 },
  },
  {
    name: "Suave",
    values: { brightness: 108, contrast: 92, saturation: 95, blur: 1, grayscale: 0, sepia: 8 },
  },
]

const ASPECT_OPTIONS: Array<{ id: AspectCrop; label: string; ratio?: number }> = [
  { id: "original", label: "Original" },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
]

function createSampleArtworkDataUrl(): string {
  const canvas = document.createElement("canvas")
  canvas.width = 1280
  canvas.height = 800
  const ctx = canvas.getContext("2d")
  if (!ctx) return ""

  fillAngledGradient(ctx, canvas.width, canvas.height, 135, [
    { offset: 0, color: "#080b1f" },
    { offset: 0.5, color: "#2b165e" },
    { offset: 1, color: "#0b3b5c" },
  ])
  drawGlowOrb(ctx, 320, 260, 340, "rgba(139, 92, 246, 0.55)")
  drawGlowOrb(ctx, 960, 520, 380, "rgba(34, 211, 238, 0.45)")
  drawGlowOrb(ctx, 740, 220, 260, "rgba(236, 72, 153, 0.4)")
  drawDecorativeGrid(ctx, canvas.width, canvas.height, 44, 0.08)

  // Formas geométricas de prueba con contraste para apreciar filtros y recorte
  ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
  ctx.beginPath()
  ctx.arc(640, 400, 175, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)"
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = "#ffffff"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.font = "700 64px system-ui, sans-serif"
  ctx.fillText("OMNIFY", 640, 382)
  ctx.fillStyle = "rgba(233, 235, 248, 0.8)"
  ctx.font = "500 22px system-ui, sans-serif"
  ctx.fillText("Imagen de muestra · Creative Studio", 640, 445)

  return canvas.toDataURL("image/png")
}

export function ImageEditorTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState("imagen-editada")
  const [adjustments, setAdjustments] =
    useState<Adjustments>(DEFAULT_ADJUSTMENTS)
  const [rotation, setRotation] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [aspectCrop, setAspectCrop] = useState<AspectCrop>("original")
  const [exportWidth, setExportWidth] = useState(1280)
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png")
  const [outputDims, setOutputDims] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  })

  const loadFromUrl = useCallback((src: string, name: string) => {
    const img = new Image()
    img.onload = () => {
      setImage(img)
      setFileName(name)
      setExportWidth(Math.min(1920, img.naturalWidth))
    }
    img.src = src
  }, [])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const cleanName = file.name.replace(/\.[^.]+$/, "") || "imagen"
      loadFromUrl(String(reader.result), cleanName)
      toast.success(`Imagen "${file.name}" cargada.`)
    }
    reader.readAsDataURL(file)
  }

  function loadSample() {
    const sampleUrl = createSampleArtworkDataUrl()
    if (sampleUrl) {
      loadFromUrl(sampleUrl, "omnify-muestra")
      toast.success("Imagen de muestra lista para editar.")
    }
  }

  function resetAll() {
    setAdjustments(DEFAULT_ADJUSTMENTS)
    setRotation(0)
    setFlipH(false)
    setFlipV(false)
    setAspectCrop("original")
    if (image) setExportWidth(Math.min(1920, image.naturalWidth))
  }

  const renderToCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement, targetWidth?: number) => {
      if (!image) return { w: 0, h: 0 }
      const ctx = targetCanvas.getContext("2d")
      if (!ctx) return { w: 0, h: 0 }

      const normalizedRot = ((rotation % 360) + 360) % 360
      const swapped = normalizedRot === 90 || normalizedRot === 270
      const baseW = swapped ? image.naturalHeight : image.naturalWidth
      const baseH = swapped ? image.naturalWidth : image.naturalHeight

      // 1. Render rotado/volteado + filtros en canvas intermedio
      const temp = document.createElement("canvas")
      temp.width = baseW
      temp.height = baseH
      const tctx = temp.getContext("2d")
      if (!tctx) return { w: 0, h: 0 }

      tctx.filter = [
        `brightness(${adjustments.brightness}%)`,
        `contrast(${adjustments.contrast}%)`,
        `saturate(${adjustments.saturation}%)`,
        `blur(${adjustments.blur}px)`,
        `grayscale(${adjustments.grayscale}%)`,
        `sepia(${adjustments.sepia}%)`,
      ].join(" ")

      tctx.translate(baseW / 2, baseH / 2)
      tctx.rotate((normalizedRot * Math.PI) / 180)
      tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
      tctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)

      // 2. Recorte centrado por proporción
      let sx = 0
      let sy = 0
      let sw = baseW
      let sh = baseH
      const selectedAspect = ASPECT_OPTIONS.find((a) => a.id === aspectCrop)
      if (selectedAspect?.ratio) {
        const currentRatio = baseW / baseH
        if (currentRatio > selectedAspect.ratio) {
          sw = Math.round(baseH * selectedAspect.ratio)
          sx = Math.round((baseW - sw) / 2)
        } else {
          sh = Math.round(baseW / selectedAspect.ratio)
          sy = Math.round((baseH - sh) / 2)
        }
      }

      const finalW = targetWidth
        ? Math.max(64, Math.min(4096, Math.round(targetWidth)))
        : sw
      const finalH = Math.max(64, Math.round((finalW * sh) / sw))

      targetCanvas.width = finalW
      targetCanvas.height = finalH
      ctx.clearRect(0, 0, finalW, finalH)
      ctx.drawImage(temp, sx, sy, sw, sh, 0, 0, finalW, finalH)

      return { w: finalW, h: finalH }
    },
    [adjustments, aspectCrop, flipH, flipV, image, rotation]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image) return
    const dims = renderToCanvas(canvas, exportWidth)
    setOutputDims(dims)
  }, [exportWidth, image, renderToCanvas])

  function handleDownload() {
    if (!image) return
    const exportCanvas = document.createElement("canvas")
    renderToCanvas(exportCanvas, exportWidth)
    const mime =
      exportFormat === "png"
        ? "image/png"
        : exportFormat === "jpeg"
          ? "image/jpeg"
          : "image/webp"
    downloadCanvas(exportCanvas, `${fileName}-editada.${exportFormat}`, mime, 0.92)
    toast.success(`Imagen descargada en ${exportFormat.toUpperCase()}.`)
  }

  const sliderConfigs: Array<{
    key: keyof Adjustments
    label: string
    min: number
    max: number
    unit: string
  }> = [
    { key: "brightness", label: "Brillo", min: 50, max: 180, unit: "%" },
    { key: "contrast", label: "Contraste", min: 50, max: 180, unit: "%" },
    { key: "saturation", label: "Saturación", min: 0, max: 200, unit: "%" },
    { key: "grayscale", label: "Blanco y negro", min: 0, max: 100, unit: "%" },
    { key: "sepia", label: "Sepia", min: 0, max: 100, unit: "%" },
    { key: "blur", label: "Desenfoque", min: 0, max: 10, unit: "px" },
  ]

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(310px,0.95fr)_minmax(0,1.45fr)]">
      <GlassPanel className="space-y-5 p-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 gap-1.5"
          >
            <ImagePlus className="size-4" />
            {image ? "Cambiar imagen" : "Subir imagen"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadSample}
            className="gap-1.5"
          >
            <Sparkles className="size-3.5" />
            Muestra
          </Button>
        </div>

        <div className="space-y-2 border-t border-foreground/10 pt-4">
          <Label className="text-xs">Filtros rápidos</Label>
          <div className="flex flex-wrap gap-1.5">
            {FILTER_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                disabled={!image}
                onClick={() => setAdjustments(preset.values)}
                className="rounded-lg border border-foreground/10 bg-foreground/[0.03] px-2.5 py-1.5 text-xs font-medium hover:border-fuchsia-500/40 disabled:opacity-40"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-foreground/10 pt-4">
          {sliderConfigs.map((item) => (
            <div key={item.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <Label htmlFor={`img-${item.key}`}>{item.label}</Label>
                <span className="font-mono text-muted-foreground">
                  {adjustments[item.key]}
                  {item.unit}
                </span>
              </div>
              <input
                id={`img-${item.key}`}
                type="range"
                min={item.min}
                max={item.max}
                disabled={!image}
                value={adjustments[item.key]}
                onChange={(event) =>
                  setAdjustments((prev) => ({
                    ...prev,
                    [item.key]: Number(event.target.value),
                  }))
                }
                className="w-full accent-brand-violet disabled:opacity-40"
              />
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-foreground/10 pt-4">
          <Label className="text-xs">Transformar y recortar</Label>
          <div className="grid grid-cols-4 gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!image}
              onClick={() => setRotation((r) => r - 90)}
              aria-label="Rotar 90 grados a la izquierda"
            >
              <RotateCcw className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!image}
              onClick={() => setRotation((r) => r + 90)}
              aria-label="Rotar 90 grados a la derecha"
            >
              <RotateCw className="size-4" />
            </Button>
            <Button
              type="button"
              variant={flipH ? "secondary" : "outline"}
              size="sm"
              disabled={!image}
              onClick={() => setFlipH((v) => !v)}
              aria-label="Voltear horizontalmente"
            >
              <FlipHorizontal2 className="size-4" />
            </Button>
            <Button
              type="button"
              variant={flipV ? "secondary" : "outline"}
              size="sm"
              disabled={!image}
              onClick={() => setFlipV((v) => !v)}
              aria-label="Voltear verticalmente"
            >
              <FlipVertical2 className="size-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={!image}
                onClick={() => setAspectCrop(opt.id)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium disabled:opacity-40",
                  aspectCrop === opt.id
                    ? "border-fuchsia-500/45 bg-fuchsia-500/15"
                    : "border-foreground/10 text-muted-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-foreground/10 pt-4">
          <div className="space-y-1.5">
            <Label htmlFor="img-width" className="text-xs">
              Ancho salida (px)
            </Label>
            <Input
              id="img-width"
              type="number"
              min={64}
              max={4096}
              disabled={!image}
              value={exportWidth}
              onChange={(event) =>
                setExportWidth(Math.max(64, Number(event.target.value) || 64))
              }
              className="h-9 font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="img-format" className="text-xs">
              Formato
            </Label>
            <select
              id="img-format"
              disabled={!image}
              value={exportFormat}
              onChange={(event) =>
                setExportFormat(event.target.value as ExportFormat)
              }
              className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs outline-none disabled:opacity-40"
            >
              <option value="png">PNG (sin pérdida)</option>
              <option value="jpeg">JPEG (ligero)</option>
              <option value="webp">WebP (moderno)</option>
            </select>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!image}
          onClick={resetAll}
          className="w-full text-muted-foreground"
        >
          Restablecer todos los ajustes
        </Button>
      </GlassPanel>

      <GlassPanel className="flex flex-col justify-between gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Lienzo de edición</h2>
            <p className="font-mono text-xs text-muted-foreground">
              {outputDims.w > 0
                ? `${outputDims.w} × ${outputDims.h} px · Procesamiento local en tu navegador`
                : "Sube una imagen o carga la muestra para comenzar"}
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            disabled={!image}
            onClick={handleDownload}
            className="gap-1.5"
          >
            <Download className="size-4" />
            Descargar {exportFormat.toUpperCase()}
          </Button>
        </div>

        <div className="flex min-h-[24rem] flex-1 items-center justify-center rounded-xl border border-foreground/10 bg-[#070915] p-4">
          {image ? (
            <canvas
              ref={canvasRef}
              className="max-h-[30rem] max-w-full rounded-lg object-contain shadow-2xl"
            />
          ) : (
            <div className="max-w-sm space-y-3 text-center">
              <p className="text-sm font-medium text-foreground">
                Ninguna imagen cargada todavía
              </p>
              <p className="text-xs text-muted-foreground">
                Sube un archivo PNG, JPG o WebP desde tu equipo para ajustar
                colores, rotar, recortar y exportar sin subir nada a servidores
                externos.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5"
                >
                  <ImagePlus className="size-4" />
                  Elegir archivo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={loadSample}
                >
                  Usar muestra
                </Button>
              </div>
            </div>
          )}
        </div>
      </GlassPanel>
    </div>
  )
}
