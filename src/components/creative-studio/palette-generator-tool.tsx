"use client"

import { useCallback, useEffect, useState } from "react"
import {
  BookmarkPlus,
  Copy,
  Download,
  Lock,
  LockOpen,
  RefreshCw,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  contrastRatio,
  exportPaletteAsCss,
  exportPaletteAsTailwind,
  formatHslString,
  formatRgbString,
  generateHarmonyPalette,
  getBestTextColor,
  normalizeHex,
  type HarmonyMode,
} from "@/lib/creative-studio/colors"
import { downloadCanvas } from "@/lib/creative-studio/canvas-export"
import { cn } from "@/lib/utils"

interface Swatch {
  hex: string
  locked: boolean
}

interface SavedPalette {
  id: string
  name: string
  colors: string[]
}

const STORAGE_KEY = "omnify.creative-studio.palettes.v1"

const HARMONY_MODES: Array<{ id: HarmonyMode; label: string }> = [
  { id: "analogous", label: "Análoga" },
  { id: "complementary", label: "Complementaria" },
  { id: "triadic", label: "Tríada" },
  { id: "monochromatic", label: "Monocromática" },
  { id: "split", label: "Dividida" },
  { id: "random", label: "Aleatoria" },
]

const INITIAL_COLORS = ["#8b5cf6", "#3b82f6", "#22d3ee", "#ec4899", "#0b0e20"]

export function PaletteGeneratorTool() {
  const [harmony, setHarmony] = useState<HarmonyMode>("analogous")
  const [baseColor, setBaseColor] = useState("#8b5cf6")
  const [swatches, setSwatches] = useState<Swatch[]>(
    INITIAL_COLORS.map((hex) => ({ hex, locked: false }))
  )
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as SavedPalette[]
        if (Array.isArray(parsed)) setSavedPalettes(parsed)
      }
    } catch {
      // Ignora almacenamiento no disponible.
    }
  }, [])

  const regenerate = useCallback(
    (nextBase = baseColor, nextHarmony = harmony) => {
      const generated = generateHarmonyPalette(nextBase, nextHarmony)
      setSwatches((prev) =>
        prev.map((swatch, idx) =>
          swatch.locked ? swatch : { ...swatch, hex: generated[idx] ?? swatch.hex }
        )
      )
    },
    [baseColor, harmony]
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.code === "Space") {
        event.preventDefault()
        regenerate(baseColor, "random")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [baseColor, regenerate])

  function updateSwatchHex(index: number, nextRaw: string) {
    const valid = normalizeHex(nextRaw)
    if (!valid) return
    setSwatches((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, hex: valid } : item))
    )
  }

  function toggleLock(index: number) {
    setSwatches((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, locked: !item.locked } : item
      )
    )
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} copiado al portapapeles.`)
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  function exportPng() {
    const canvas = document.createElement("canvas")
    canvas.width = 1200
    canvas.height = 480
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const colW = canvas.width / swatches.length
    swatches.forEach((swatch, idx) => {
      const x = idx * colW
      ctx.fillStyle = swatch.hex
      ctx.fillRect(x, 0, colW, canvas.height)

      const textColor = getBestTextColor(swatch.hex)
      ctx.fillStyle = textColor
      ctx.font = "600 22px system-ui, sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(swatch.hex.toUpperCase(), x + colW / 2, canvas.height - 46)
      ctx.font = "400 13px system-ui, sans-serif"
      ctx.globalAlpha = 0.8
      ctx.fillText(formatRgbString(swatch.hex), x + colW / 2, canvas.height - 22)
      ctx.globalAlpha = 1
    })

    downloadCanvas(canvas, "omnify-paleta.png", "image/png")
    toast.success("Imagen PNG de la paleta descargada.")
  }

  function saveCurrentPalette() {
    const colors = swatches.map((s) => s.hex)
    const entry: SavedPalette = {
      id: `${Date.now()}`,
      name: `Paleta ${savedPalettes.length + 1}`,
      colors,
    }
    const next = [entry, ...savedPalettes].slice(0, 12)
    setSavedPalettes(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      toast.success("Paleta guardada localmente en tu navegador.")
    } catch {
      toast.error("No se pudo guardar la paleta.")
    }
  }

  function deleteSavedPalette(id: string) {
    const next = savedPalettes.filter((item) => item.id !== id)
    setSavedPalettes(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignora error de almacenamiento.
    }
  }

  const hexList = swatches.map((s) => s.hex)

  return (
    <div className="space-y-6">
      <GlassPanel className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="palette-base">Color base</Label>
            <div className="flex items-center gap-2">
              <input
                id="palette-base"
                type="color"
                value={baseColor}
                onChange={(event) => {
                  const next = event.target.value
                  setBaseColor(next)
                  regenerate(next, harmony)
                }}
                className="h-9 w-11 cursor-pointer rounded-lg border border-input bg-transparent p-1"
              />
              <Input
                value={baseColor}
                onChange={(event) => {
                  const next = event.target.value
                  setBaseColor(next)
                  const normalized = normalizeHex(next)
                  if (normalized) regenerate(normalized, harmony)
                }}
                className="h-9 w-28 font-mono text-xs uppercase"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Armonía</Label>
            <div className="flex flex-wrap gap-1.5">
              {HARMONY_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setHarmony(mode.id)
                    regenerate(baseColor, mode.id)
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    harmony === mode.id
                      ? "border-fuchsia-500/45 bg-fuchsia-500/15 text-foreground"
                      : "border-foreground/10 bg-foreground/[0.02] text-muted-foreground hover:text-foreground"
                  )}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => regenerate(baseColor, harmony)}
            className="gap-1.5"
          >
            <RefreshCw className="size-3.5" />
            Regenerar
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={saveCurrentPalette}
            className="gap-1.5"
          >
            <BookmarkPlus className="size-3.5" />
            Guardar
          </Button>
        </div>
      </GlassPanel>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {swatches.map((swatch, index) => {
          const textColor = getBestTextColor(swatch.hex)
          const ratio = contrastRatio(swatch.hex, textColor)
          const wcag = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "AA Grande"

          return (
            <GlassPanel
              key={index}
              className="flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div
                className="relative flex h-36 flex-col justify-between p-3.5"
                style={{ backgroundColor: swatch.hex, color: textColor }}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-black/15 px-2 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-xs">
                    {wcag} · {ratio}:1
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleLock(index)}
                    aria-label={
                      swatch.locked ? "Desbloquear color" : "Bloquear color"
                    }
                    className="flex size-7 items-center justify-center rounded-md bg-black/15 transition-colors hover:bg-black/25"
                  >
                    {swatch.locked ? (
                      <Lock className="size-3.5" />
                    ) : (
                      <LockOpen className="size-3.5" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => copyText(swatch.hex.toUpperCase(), "HEX")}
                  className="w-fit rounded-md bg-black/15 px-2.5 py-1 font-mono text-sm font-semibold tracking-wide transition-colors hover:bg-black/25"
                >
                  {swatch.hex.toUpperCase()}
                </button>
              </div>

              <div className="space-y-2 p-3">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={swatch.hex}
                    onChange={(event) =>
                      updateSwatchHex(index, event.target.value)
                    }
                    aria-label={`Editar color ${index + 1}`}
                    className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                  />
                  <button
                    type="button"
                    onClick={() => copyText(formatRgbString(swatch.hex), "RGB")}
                    className="truncate font-mono text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    {formatRgbString(swatch.hex)}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(formatHslString(swatch.hex), "HSL")}
                  className="block truncate font-mono text-[11px] text-muted-foreground hover:text-foreground"
                >
                  {formatHslString(swatch.hex)}
                </button>
              </div>
            </GlassPanel>
          )
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,1fr)]">
        <GlassPanel className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Vista previa aplicada</h2>
              <p className="text-xs text-muted-foreground">
                Pulsa <kbd className="rounded border px-1 font-mono text-[10px]">Espacio</kbd>{" "}
                para generar una paleta aleatoria respetando los colores bloqueados.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  copyText(exportPaletteAsCss(hexList), "Variables CSS")
                }
                className="gap-1"
              >
                <Copy className="size-3" />
                CSS
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  copyText(exportPaletteAsTailwind(hexList), "Tema Tailwind")
                }
                className="gap-1"
              >
                <Copy className="size-3" />
                Tailwind
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  copyText(JSON.stringify(hexList, null, 2), "JSON")
                }
                className="gap-1"
              >
                <Copy className="size-3" />
                JSON
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={exportPng}
                className="gap-1"
              >
                <Download className="size-3" />
                PNG
              </Button>
            </div>
          </div>

          <div
            className="rounded-xl border p-6 transition-colors"
            style={{
              backgroundColor: hexList[4],
              borderColor: `${hexList[0]}55`,
              color: getBestTextColor(hexList[4]),
            }}
          >
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: hexList[2],
                color: getBestTextColor(hexList[2]),
              }}
            >
              Etiqueta de acento
            </span>
            <h3 className="mt-4 text-xl font-semibold">
              Ejemplo de interfaz con tu paleta
            </h3>
            <p className="mt-1.5 max-w-lg text-sm opacity-80">
              Comprueba la jerarquía visual, el equilibrio cromático y la
              legibilidad antes de aplicar estos colores a tu proyecto.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <span
                className="rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: hexList[0],
                  color: getBestTextColor(hexList[0]),
                }}
              >
                Botón primario
              </span>
              <span
                className="rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: hexList[1],
                  color: getBestTextColor(hexList[1]),
                }}
              >
                Botón secundario
              </span>
              <span
                className="rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: hexList[3],
                  color: getBestTextColor(hexList[3]),
                }}
              >
                Destacado
              </span>
            </div>
          </div>
        </GlassPanel>

        <GlassPanel className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Paletas guardadas</h2>
              <p className="text-xs text-muted-foreground">
                Guardadas localmente en tu navegador.
              </p>
            </div>
            <Badge variant="secondary">{savedPalettes.length}</Badge>
          </div>

          {savedPalettes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-foreground/10 p-6 text-center text-xs text-muted-foreground">
              Pulsa <strong>Guardar</strong> para conservar tus combinaciones
              favoritas aquí.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {savedPalettes.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-lg border border-foreground/10 bg-foreground/[0.02] p-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSwatches(
                        item.colors.map((hex) => ({ hex, locked: false }))
                      )
                      toast.success("Paleta cargada.")
                    }}
                    className="flex flex-1 overflow-hidden rounded-md"
                    aria-label={`Cargar ${item.name}`}
                  >
                    {item.colors.map((hex, i) => (
                      <span
                        key={`${item.id}-${i}`}
                        className="h-8 flex-1"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => deleteSavedPalette(item.id)}
                    aria-label={`Eliminar ${item.name}`}
                  >
                    <Trash2 className="size-3.5 text-muted-foreground" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </GlassPanel>
      </div>
    </div>
  )
}
