"use client"

import { useState } from "react"
import { Copy, Loader2, WandSparkles } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { requestAiCompletion } from "@/lib/ai/client"
import { cn } from "@/lib/utils"

const ACTIONS = [
  { id: "explain", label: "Explicar código" },
  { id: "debug", label: "Encontrar bugs" },
  { id: "refactor", label: "Refactorizar" },
  { id: "generate", label: "Generar código" },
  { id: "tests", label: "Escribir pruebas" },
] as const

const LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "SQL",
  "HTML / CSS",
  "General",
] as const

export function CodingAssistantTool() {
  const [action, setAction] = useState<(typeof ACTIONS)[number]["id"]>("explain")
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>("TypeScript")
  const [instruction, setInstruction] = useState("")
  const [code, setCode] = useState("")
  const [output, setOutput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!code.trim() && !instruction.trim()) {
      toast.info("Pega un fragmento de código o escribe lo que necesitas.")
      return
    }

    const actionLabel =
      ACTIONS.find((item) => item.id === action)?.label ?? "Ayudar con código"

    setLoading(true)
    setError(null)

    const prompt = [
      `Acción solicitada: ${actionLabel}`,
      `Lenguaje: ${language}`,
      instruction.trim() ? `Contexto / instrucción: ${instruction.trim()}` : null,
      code.trim() ? `\nCódigo:\n\`\`\`\n${code.trim()}\n\`\`\`` : null,
    ]
      .filter(Boolean)
      .join("\n")

    const result = await requestAiCompletion({
      task: "coding",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.25,
    })

    setLoading(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setOutput(result.text)
    toast.success("Respuesta técnica lista.")
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <GlassPanel className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Operación</Label>
            <div className="flex flex-wrap gap-1.5">
              {ACTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAction(item.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    action === item.id
                      ? "border-brand-violet/50 bg-brand-violet/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="code-lang" className="text-xs">
                Lenguaje
              </Label>
              <select
                id="code-lang"
                value={language}
                onChange={(e) =>
                  setLanguage(e.target.value as (typeof LANGUAGES)[number])
                }
                className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="code-instruction" className="text-xs">
                Instrucción o error observado
              </Label>
              <Input
                id="code-instruction"
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Ej. Optimiza esta consulta o corrige el error"
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="code-snippet" className="text-xs">
              Código fuente
            </Label>
            <Textarea
              id="code-snippet"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              placeholder="Pega aquí tu código (o déjalo vacío si eliges Generar código)..."
              className="min-h-64 font-mono text-xs leading-relaxed"
            />
          </div>

          <Button
            type="submit"
            disabled={loading || (!code.trim() && !instruction.trim())}
            className="w-full gap-1.5"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <WandSparkles className="size-4" />
            )}
            {loading ? "Analizando..." : "Consultar asistente de código"}
          </Button>
        </form>
      </GlassPanel>

      <GlassPanel className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-foreground/10 pb-3">
          <h2 className="font-semibold">Respuesta técnica</h2>
          <Button
            type="button"
            variant="outline"
            size="xs"
            disabled={!output}
            onClick={async () => {
              await navigator.clipboard.writeText(output)
              toast.success("Respuesta copiada.")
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

        <div className="min-h-80 flex-1 overflow-auto rounded-xl border border-foreground/10 bg-background/60 p-4 text-sm leading-relaxed whitespace-pre-wrap scrollbar-slim">
          {output || (
            <span className="text-muted-foreground">
              El análisis, explicación o código sugerido aparecerá aquí.
            </span>
          )}
        </div>
      </GlassPanel>
    </div>
  )
}
