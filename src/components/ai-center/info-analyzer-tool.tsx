"use client"

import { useMemo, useRef, useState } from "react"
import { ChartColumn, Copy, Download, FileUp, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { requestAiCompletion } from "@/lib/ai/client"
import { cn } from "@/lib/utils"

const ANALYSIS_MODES = [
  { id: "patterns", label: "Patrones y tendencias" },
  { id: "executive", label: "Resumen ejecutivo" },
  { id: "anomalies", label: "Anomalías y riesgos" },
  { id: "actions", label: "Recomendaciones" },
] as const

const SAMPLE_CSV = `Mes,UsuariosActivos,ConversionPct,TicketsSoporte
Enero,1240,3.2,48
Febrero,1490,3.5,42
Marzo,1810,3.8,39
Abril,1760,3.1,67
Mayo,2290,4.4,35`

function inspectDatasetLocally(raw: string) {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0)
  const numbers = trimmed.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []

  let detectedFormat = "Texto"
  let structureHint = `${lines.length} líneas`

  try {
    const parsed = JSON.parse(trimmed)
    detectedFormat = "JSON"
    structureHint = Array.isArray(parsed)
      ? `${parsed.length} elementos`
      : `${Object.keys(parsed as Record<string, unknown>).length} claves raíz`
  } catch {
    if (lines.length >= 2 && lines[0].includes(",")) {
      detectedFormat = "CSV"
      const cols = lines[0].split(",").length
      structureHint = `${lines.length - 1} filas × ${cols} columnas`
    }
  }

  const numericSummary =
    numbers.length > 0
      ? {
          count: numbers.length,
          min: Math.min(...numbers),
          max: Math.max(...numbers),
          avg:
            Math.round(
              (numbers.reduce((acc, n) => acc + n, 0) / numbers.length) * 100
            ) / 100,
        }
      : null

  return { detectedFormat, structureHint, numericSummary }
}

export function InfoAnalyzerTool() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dataInput, setDataInput] = useState(SAMPLE_CSV)
  const [question, setQuestion] = useState("")
  const [mode, setMode] =
    useState<(typeof ANALYSIS_MODES)[number]["id"]>("patterns")
  const [output, setOutput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const localStats = useMemo(
    () => inspectDatasetLocally(dataInput),
    [dataInput]
  )

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setDataInput(String(reader.result ?? "").slice(0, 20000))
      toast.success(`Archivo "${file.name}" cargado para análisis.`)
    }
    reader.readAsText(file)
    event.target.value = ""
  }

  async function handleAnalyze(event: React.FormEvent) {
    event.preventDefault()
    if (!dataInput.trim()) return

    const modeLabel =
      ANALYSIS_MODES.find((m) => m.id === mode)?.label ?? "Análisis general"

    setLoading(true)
    setError(null)

    const prompt = [
      `Tipo de análisis: ${modeLabel}.`,
      question.trim() ? `Pregunta específica: ${question.trim()}` : null,
      "Datos a analizar:",
      dataInput.trim(),
    ]
      .filter(Boolean)
      .join("\n\n")

    const result = await requestAiCompletion({
      task: "analyze",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    })

    setLoading(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setOutput(result.text)
    toast.success("Análisis completado.")
  }

  function downloadReport() {
    if (!output) return
    const blob = new Blob([output], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "omnify-analisis.md"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      {localStats && (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <GlassPanel className="p-4">
            <p className="text-[11px] text-muted-foreground uppercase">Formato</p>
            <p className="mt-1 font-mono text-lg font-semibold">
              {localStats.detectedFormat}
            </p>
          </GlassPanel>
          <GlassPanel className="p-4">
            <p className="text-[11px] text-muted-foreground uppercase">
              Estructura
            </p>
            <p className="mt-1 font-mono text-lg font-semibold">
              {localStats.structureHint}
            </p>
          </GlassPanel>
          <GlassPanel className="p-4">
            <p className="text-[11px] text-muted-foreground uppercase">
              Valores numéricos
            </p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums">
              {localStats.numericSummary?.count ?? 0}
            </p>
          </GlassPanel>
          <GlassPanel className="p-4">
            <p className="text-[11px] text-muted-foreground uppercase">
              Rango / Media
            </p>
            <p className="mt-1 truncate font-mono text-sm font-semibold tabular-nums">
              {localStats.numericSummary
                ? `${localStats.numericSummary.min} – ${localStats.numericSummary.max} (μ ${localStats.numericSummary.avg})`
                : "Sin números"}
            </p>
          </GlassPanel>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <GlassPanel className="p-5 sm:p-6">
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="analyzer-input" className="text-sm font-medium">
                Datos (CSV, JSON, tabla o texto)
              </Label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,.json,.txt,.md"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => fileRef.current?.click()}
                  className="gap-1"
                >
                  <FileUp className="size-3.5" />
                  Cargar archivo
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setDataInput(SAMPLE_CSV)}
                >
                  Ejemplo CSV
                </Button>
              </div>
            </div>

            <Textarea
              id="analyzer-input"
              value={dataInput}
              onChange={(e) => setDataInput(e.target.value)}
              spellCheck={false}
              placeholder="Pega datos en CSV, JSON o notas para extraer conclusiones..."
              className="min-h-56 font-mono text-xs leading-relaxed"
            />

            <div className="space-y-2">
              <Label className="text-xs">Enfoque del análisis</Label>
              <div className="flex flex-wrap gap-1.5">
                {ANALYSIS_MODES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                      mode === item.id
                        ? "border-brand-violet/50 bg-brand-violet/15 text-foreground"
                        : "border-foreground/10 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="analyzer-q" className="text-xs">
                Pregunta específica (opcional)
              </Label>
              <Input
                id="analyzer-q"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ej. ¿Qué mes tuvo el comportamiento más atípico y por qué?"
                className="h-9 text-xs"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || !dataInput.trim()}
              className="w-full gap-1.5"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ChartColumn className="size-4" />
              )}
              {loading ? "Analizando datos..." : "Analizar información con IA"}
            </Button>
          </form>
        </GlassPanel>

        <GlassPanel className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-foreground/10 pb-3">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">Conclusiones y hallazgos</h2>
              {localStats && (
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {localStats.detectedFormat}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!output}
                onClick={async () => {
                  await navigator.clipboard.writeText(output)
                  toast.success("Análisis copiado.")
                }}
                className="gap-1"
              >
                <Copy className="size-3.5" />
                Copiar
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!output}
                onClick={downloadReport}
                className="gap-1"
              >
                <Download className="size-3.5" />
                .md
              </Button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              {error}
            </p>
          )}

          <div className="min-h-72 flex-1 overflow-auto rounded-xl border border-foreground/10 bg-background/60 p-4 text-sm leading-relaxed whitespace-pre-wrap scrollbar-slim">
            {output || (
              <span className="text-muted-foreground">
                Las estadísticas rápidas de arriba se calculan localmente al
                instante. Pulsa <strong>Analizar información con IA</strong>{" "}
                para generar el informe completo.
              </span>
            )}
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
