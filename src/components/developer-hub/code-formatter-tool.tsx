"use client"

import { useState } from "react"
import { ArrowLeftRight, Minimize2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  formatCode,
  minifyCode,
  type CodeLanguage,
  type IndentOption,
} from "@/lib/developer-hub/formatter"
import { cn } from "@/lib/utils"

const LANGUAGE_META: Record<
  CodeLanguage,
  { label: string; ext: string; sample: string }
> = {
  javascript: {
    label: "JavaScript",
    ext: "js",
    sample: `function saludar(usuario){if(!usuario){return "Hola visitante";}const fecha=new Date().getFullYear();return \`Hola \${usuario}, bienvenido en \${fecha}\`;}console.log(saludar("OMNIFY"));`,
  },
  html: {
    label: "HTML",
    ext: "html",
    sample: `<section class="hero"><div class="container"><h1>OMNIFY</h1><p>Plataforma modular para desarrolladores.</p><a href="/dashboard">Abrir panel</a></div></section>`,
  },
  css: {
    label: "CSS",
    ext: "css",
    sample: `.card{display:flex;flex-direction:column;gap:12px;padding:24px;border-radius:16px;background:rgba(17,20,42,.6);border:1px solid rgba(255,255,255,.1)}.card:hover{transform:translateY(-2px);border-color:#8b5cf6}`,
  },
  json: {
    label: "JSON",
    ext: "json",
    sample: `{"plataforma":"OMNIFY","fase":4,"modulos":["Web Tools","Developer Hub"],"config":{"tema":"dark","responsive":true}}`,
  },
}

export function CodeFormatterTool() {
  const [language, setLanguage] = useState<CodeLanguage>("javascript")
  const [indent, setIndent] = useState<IndentOption>("2")
  const [input, setInput] = useState(LANGUAGE_META.javascript.sample)
  const [output, setOutput] = useState(() =>
    formatCode(LANGUAGE_META.javascript.sample, "javascript", "2")
  )
  const [error, setError] = useState<string | null>(null)

  function runFormat(
    nextSource = input,
    nextLang = language,
    nextIndent = indent
  ) {
    try {
      const formatted = formatCode(nextSource, nextLang, nextIndent)
      setOutput(formatted)
      setError(null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo formatear el código. Revisa la sintaxis."
      )
    }
  }

  function runMinify() {
    try {
      const minified = minifyCode(input, language)
      setOutput(minified)
      setError(null)
      toast.success("Código minificado correctamente.")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo minificar el código. Revisa la sintaxis."
      )
    }
  }

  function handleLanguageChange(nextLang: CodeLanguage) {
    setLanguage(nextLang)
    const sample = LANGUAGE_META[nextLang].sample
    setInput(sample)
    runFormat(sample, nextLang, indent)
  }

  function applyOutputToInput() {
    if (!output) return
    setInput(output)
    toast.success("Resultado movido al panel de entrada.")
  }

  const inputBytes = new TextEncoder().encode(input).length
  const outputBytes = new TextEncoder().encode(output).length
  const deltaPct =
    inputBytes > 0
      ? Math.round(((outputBytes - inputBytes) / inputBytes) * 100)
      : 0

  return (
    <div className="space-y-4">
      <GlassPanel className="flex flex-wrap items-end justify-between gap-4 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label>Lenguaje</Label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(LANGUAGE_META) as CodeLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleLanguageChange(lang)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    lang === language
                      ? "border-brand-blue/45 bg-brand-blue/15 text-foreground"
                      : "border-foreground/10 bg-foreground/[0.02] text-muted-foreground hover:text-foreground"
                  )}
                >
                  {LANGUAGE_META[lang].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="formatter-indent">Sangría</Label>
            <select
              id="formatter-indent"
              value={indent}
              onChange={(event) => {
                const next = event.target.value as IndentOption
                setIndent(next)
                runFormat(input, language, next)
              }}
              className="flex h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="2">2 espacios</option>
              <option value="4">4 espacios</option>
              <option value="tab">Tabulación</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              runFormat()
              toast.success("Código formateado.")
            }}
            className="gap-1.5"
          >
            <Sparkles className="size-3.5" />
            Formatear
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={runMinify}
            className="gap-1.5"
          >
            <Minimize2 className="size-3.5" />
            Minificar
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={applyOutputToInput}
            disabled={!output}
            className="gap-1.5"
          >
            <ArrowLeftRight className="size-3.5" />
            Usar salida
          </Button>
        </div>
      </GlassPanel>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <CodeEditorPane
          label="Código de entrada"
          languageBadge={LANGUAGE_META[language].ext}
          value={input}
          onChange={setInput}
          minHeightClass="h-[24rem]"
          placeholder="Pega aquí tu código..."
        />

        <CodeEditorPane
          label="Resultado"
          languageBadge={LANGUAGE_META[language].ext}
          value={output}
          readOnly
          downloadFilename={`formatted.${LANGUAGE_META[language].ext}`}
          minHeightClass="h-[24rem]"
          placeholder="Pulsa Formatear o Minificar para ver el resultado."
          actions={
            output ? (
              <span className="mr-1 font-mono text-[11px] text-muted-foreground">
                {outputBytes} B ({deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`})
              </span>
            ) : null
          }
        />
      </div>
    </div>
  )
}
