"use client"

import { useState } from "react"
import { Copy, Lightbulb, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { requestAiCompletion } from "@/lib/ai/client"
import { cn } from "@/lib/utils"

const FORMATS = [
  "Lluvia de ideas",
  "Publicación para redes",
  "Correo profesional",
  "Esquema de artículo",
  "Propuesta de proyecto",
] as const

const TONES = ["Profesional", "Creativo", "Directo", "Didáctico"] as const

export function IdeaGeneratorTool() {
  const [format, setFormat] = useState<(typeof FORMATS)[number]>(FORMATS[0])
  const [tone, setTone] = useState<(typeof TONES)[number]>(TONES[0])
  const [topic, setTopic] = useState("")
  const [audience, setAudience] = useState("")
  const [count, setCount] = useState(5)
  const [output, setOutput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate(event: React.FormEvent) {
    event.preventDefault()
    if (!topic.trim()) return

    setLoading(true)
    setError(null)

    const prompt = [
      `Formato: ${format}.`,
      `Tono: ${tone}.`,
      audience.trim() ? `Audiencia objetivo: ${audience.trim()}.` : null,
      format === "Lluvia de ideas"
        ? `Cantidad de ideas: ${count}.`
        : null,
      `Tema o contexto: ${topic.trim()}`,
    ]
      .filter(Boolean)
      .join("\n")

    const result = await requestAiCompletion({
      task: "ideas",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
    })

    setLoading(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setOutput(result.text)
    toast.success("Contenido generado.")
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(320px,0.95fr)_minmax(0,1.45fr)]">
      <GlassPanel className="h-fit p-5 sm:p-6">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Tipo de contenido</Label>
            <div className="flex flex-wrap gap-1.5">
              {FORMATS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFormat(item)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    format === item
                      ? "border-brand-violet/50 bg-brand-violet/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Tono</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {TONES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTone(item)}
                  className={cn(
                    "rounded-lg border py-1.5 text-xs font-medium",
                    tone === item
                      ? "border-brand-cyan/45 bg-brand-cyan/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="idea-topic">Tema o contexto</Label>
            <Textarea
              id="idea-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ej. Campaña de lanzamiento para una app de productividad estudiantil..."
              className="min-h-28 text-sm"
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="idea-audience" className="text-xs">
                Audiencia (opcional)
              </Label>
              <Input
                id="idea-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="Ej. Desarrolladores junior"
                className="h-9 text-xs"
              />
            </div>

            {format === "Lluvia de ideas" && (
              <div className="space-y-1.5">
                <Label htmlFor="idea-count" className="text-xs">
                  Cantidad ({count})
                </Label>
                <input
                  id="idea-count"
                  type="range"
                  min={3}
                  max={10}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="mt-2 w-full accent-brand-violet"
                />
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading || !topic.trim()}
            className="w-full gap-1.5"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Lightbulb className="size-4" />
            )}
            {loading ? "Generando..." : "Generar ideas / texto"}
          </Button>
        </form>
      </GlassPanel>

      <GlassPanel className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-foreground/10 pb-3">
          <h2 className="font-semibold">Propuesta generada</h2>
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={!output}
            onClick={async () => {
              await navigator.clipboard.writeText(output)
              toast.success("Texto copiado.")
            }}
            className="gap-1"
          >
            <Copy className="size-3.5" />
            Copiar
          </Button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        <div className="min-h-80 flex-1 rounded-xl border border-foreground/10 bg-background/60 p-4 text-sm leading-relaxed whitespace-pre-wrap">
          {output || (
            <span className="text-muted-foreground">
              Define un tema a la izquierda y pulsa Generar para recibir ideas o
              borradores listos para adaptar.
            </span>
          )}
        </div>
      </GlassPanel>
    </div>
  )
}
