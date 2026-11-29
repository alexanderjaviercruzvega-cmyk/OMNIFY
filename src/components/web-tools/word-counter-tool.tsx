"use client"

import { useMemo, useState } from "react"
import { Copy, Eraser, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  analyzeText,
  formatReadingDuration,
  normalizeSpaces,
  toTitleCase,
} from "@/lib/web-tools/text-stats"
import { cn } from "@/lib/utils"

const CHAR_LIMIT_PRESETS = [
  { label: "Sin límite", limit: 0 },
  { label: "Meta descripción (160)", limit: 160 },
  { label: "Publicación X (280)", limit: 280 },
  { label: "LinkedIn (3000)", limit: 3000 },
]

export function WordCounterTool() {
  const [text, setText] = useState("")
  const [ignoreStopWords, setIgnoreStopWords] = useState(true)
  const [charLimit, setCharLimit] = useState(0)

  const stats = useMemo(
    () => analyzeText(text, ignoreStopWords),
    [ignoreStopWords, text]
  )

  const metricCards = [
    { label: "Palabras", value: stats.words },
    { label: "Caracteres", value: stats.characters },
    { label: "Sin espacios", value: stats.charactersNoSpaces },
    { label: "Oraciones", value: stats.sentences },
    { label: "Párrafos", value: stats.paragraphs },
    { label: "Líneas", value: stats.lines },
  ]

  async function copyText() {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Texto copiado al portapapeles.")
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  const limitRatio =
    charLimit > 0 ? Math.min(100, (stats.characters / charLimit) * 100) : 0
  const overLimit = charLimit > 0 && stats.characters > charLimit

  return (
    <div className="space-y-6">
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
        {metricCards.map((card) => (
          <GlassPanel key={card.label} className="p-4">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {card.label}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums">
              {card.value}
            </p>
          </GlassPanel>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <GlassPanel className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="word-counter-input" className="text-sm font-medium">
              Texto a analizar
            </Label>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!text}
                onClick={() => setText((prev) => prev.toUpperCase())}
              >
                MAYÚSCULAS
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!text}
                onClick={() => setText((prev) => prev.toLowerCase())}
              >
                minúsculas
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!text}
                onClick={() => setText((prev) => toTitleCase(prev))}
              >
                Capitalizar
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!text}
                onClick={() => {
                  setText((prev) => normalizeSpaces(prev))
                  toast.success("Espacios extra eliminados.")
                }}
              >
                <Sparkles className="size-3" />
                Limpiar espacios
              </Button>
            </div>
          </div>

          <Textarea
            id="word-counter-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Escribe o pega aquí tu texto para ver el conteo y estadísticas al instante..."
            className="min-h-64 resize-y text-sm leading-relaxed"
          />

          {charLimit > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Referencia de longitud
                </span>
                <span
                  className={cn(
                    "font-mono tabular-nums",
                    overLimit ? "font-medium text-destructive" : "text-muted-foreground"
                  )}
                >
                  {stats.characters} / {charLimit}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-200",
                    overLimit ? "bg-destructive" : "bg-brand-gradient"
                  )}
                  style={{ width: `${limitRatio}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CHAR_LIMIT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCharLimit(preset.limit)}
                  className={cn(
                    "rounded-md border px-2 py-1 text-xs transition-colors",
                    charLimit === preset.limit
                      ? "border-brand-cyan/40 bg-brand-cyan/10 text-foreground"
                      : "border-foreground/10 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={copyText}
                disabled={!text}
                className="gap-1.5"
              >
                <Copy className="size-3.5" />
                Copiar
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setText("")}
                disabled={!text}
                className="gap-1.5 text-muted-foreground"
              >
                <Eraser className="size-3.5" />
                Limpiar
              </Button>
            </div>
          </div>
        </GlassPanel>

        <div className="space-y-4">
          <GlassPanel className="space-y-3 p-5">
            <h2 className="font-semibold">Tiempos estimados</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-foreground/10 bg-foreground/[0.02] p-3">
                <p className="text-xs text-muted-foreground">Lectura silenciosa</p>
                <p className="mt-1 font-mono text-base font-semibold">
                  {formatReadingDuration(stats.readingMinutes)}
                </p>
                <p className="text-[11px] text-muted-foreground">~200 ppm</p>
              </div>
              <div className="rounded-lg border border-foreground/10 bg-foreground/[0.02] p-3">
                <p className="text-xs text-muted-foreground">En voz alta</p>
                <p className="mt-1 font-mono text-base font-semibold">
                  {formatReadingDuration(stats.speakingMinutes)}
                </p>
                <p className="text-[11px] text-muted-foreground">~130 ppm</p>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Palabras frecuentes</h2>
              <button
                type="button"
                onClick={() => setIgnoreStopWords((v) => !v)}
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {ignoreStopWords ? "Incluir conectores" : "Omitir conectores"}
              </button>
            </div>

            {stats.topWords.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Escribe algunas palabras para analizar su densidad y frecuencia.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {stats.topWords.map((item) => (
                  <li key={item.word} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{item.word}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          {item.count}×
                        </Badge>
                        <span className="w-10 text-right font-mono text-muted-foreground">
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
                      <div
                        className="h-full rounded-full bg-brand-gradient"
                        style={{ width: `${Math.min(100, item.percentage * 3)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}
