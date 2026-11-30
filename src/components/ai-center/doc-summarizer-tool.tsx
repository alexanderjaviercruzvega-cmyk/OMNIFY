"use client"

import { useRef, useState } from "react"
import { Copy, Download, FileUp, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { requestAiCompletion } from "@/lib/ai/client"
import { cn } from "@/lib/utils"

type SummaryStyle = "bullets" | "executive" | "actions" | "detailed"
type SummaryLength = "corto" | "medio" | "extenso"

const STYLE_LABELS: Record<SummaryStyle, string> = {
  bullets: "Puntos clave",
  executive: "Resumen ejecutivo",
  actions: "Lista de acciones",
  detailed: "Síntesis detallada",
}

export function DocSummarizerTool() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [sourceText, setSourceText] = useState("")
  const [style, setStyle] = useState<SummaryStyle>("bullets")
  const [length, setLength] = useState<SummaryLength>("medio")
  const [output, setOutput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const wordCount = sourceText.trim()
    ? sourceText.trim().split(/\s+/).length
    : 0

  function handleLoadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setSourceText(String(reader.result ?? "").slice(0, 20000))
      toast.success(`Archivo "${file.name}" cargado.`)
    }
    reader.readAsText(file)
    event.target.value = ""
  }

  async function handleSummarize(event: React.FormEvent) {
    event.preventDefault()
    if (!sourceText.trim()) {
      toast.info("Pega un texto o carga un archivo .txt / .md para resumir.")
      return
    }

    setLoading(true)
    setError(null)

    const prompt = [
      `Formato solicitado: ${STYLE_LABELS[style]}.`,
      `Extensión deseada: ${length}.`,
      "Resume fielmente el siguiente texto en español:",
      "",
      sourceText.trim(),
    ].join("\n")

    const result = await requestAiCompletion({
      task: "summarize",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    })

    setLoading(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setOutput(result.text)
    toast.success("Resumen generado.")
  }

  function downloadMarkdown() {
    if (!output) return
    const blob = new Blob([output], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "omnify-resumen.md"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <GlassPanel className="p-5 sm:p-6">
        <form onSubmit={handleSummarize} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="sum-input" className="text-sm font-medium">
              Texto o documento original
            </Label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">
                {wordCount} palabras
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv,.json"
                onChange={handleLoadFile}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => fileInputRef.current?.click()}
                className="gap-1"
              >
                <FileUp className="size-3.5" />
                Cargar .txt/.md
              </Button>
            </div>
          </div>

          <Textarea
            id="sum-input"
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Pega aquí un artículo, minuta, apunte o documento largo..."
            className="min-h-64 text-sm leading-relaxed"
          />

          <div className="space-y-2">
            <Label className="text-xs">Estilo de resumen</Label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(STYLE_LABELS) as SummaryStyle[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStyle(item)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    style === item
                      ? "border-brand-violet/50 bg-brand-violet/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {STYLE_LABELS[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5">
              {(["corto", "medio", "extenso"] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => setLength(len)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs capitalize",
                    length === len
                      ? "border-brand-cyan/45 bg-brand-cyan/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground"
                  )}
                >
                  {len}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              disabled={loading || !sourceText.trim()}
              className="gap-1.5"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {loading ? "Resumiendo..." : "Generar resumen"}
            </Button>
          </div>
        </form>
      </GlassPanel>

      <GlassPanel className="flex flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 border-b border-foreground/10 pb-3">
          <h2 className="font-semibold">Resultado del resumen</h2>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={!output}
              onClick={async () => {
                await navigator.clipboard.writeText(output)
                toast.success("Resumen copiado.")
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
              onClick={downloadMarkdown}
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

        <div className="min-h-72 flex-1 rounded-xl border border-foreground/10 bg-background/60 p-4 text-sm leading-relaxed whitespace-pre-wrap">
          {output || (
            <span className="text-muted-foreground">
              El resumen aparecerá aquí cuando proceses un texto.
            </span>
          )}
        </div>
      </GlassPanel>
    </div>
  )
}
