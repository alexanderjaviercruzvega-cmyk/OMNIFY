"use client"

import { useCallback, useEffect, useState } from "react"
import { Copy, Delete, History, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  evaluateExpression,
  formatCalculatorNumber,
  type AngleMode,
} from "@/lib/web-tools/calculator"
import { cn } from "@/lib/utils"

interface HistoryEntry {
  id: number
  expression: string
  result: string
}

interface CalcButton {
  label: string
  insert?: string
  action?: "clear" | "backspace" | "equals" | "sign"
  tone?: "default" | "operator" | "accent" | "muted"
  span?: 2
}

const STANDARD_KEYS: CalcButton[] = [
  { label: "C", action: "clear", tone: "muted" },
  { label: "(", insert: "(", tone: "muted" },
  { label: ")", insert: ")", tone: "muted" },
  { label: "÷", insert: "÷", tone: "operator" },
  { label: "7", insert: "7" },
  { label: "8", insert: "8" },
  { label: "9", insert: "9" },
  { label: "×", insert: "×", tone: "operator" },
  { label: "4", insert: "4" },
  { label: "5", insert: "5" },
  { label: "6", insert: "6" },
  { label: "−", insert: "−", tone: "operator" },
  { label: "1", insert: "1" },
  { label: "2", insert: "2" },
  { label: "3", insert: "3" },
  { label: "+", insert: "+", tone: "operator" },
  { label: "±", action: "sign", tone: "muted" },
  { label: "0", insert: "0" },
  { label: ".", insert: "." },
  { label: "=", action: "equals", tone: "accent" },
]

const SCIENTIFIC_KEYS: CalcButton[] = [
  { label: "sin", insert: "sin(", tone: "muted" },
  { label: "cos", insert: "cos(", tone: "muted" },
  { label: "tan", insert: "tan(", tone: "muted" },
  { label: "log", insert: "log(", tone: "muted" },
  { label: "ln", insert: "ln(", tone: "muted" },
  { label: "√", insert: "√(", tone: "muted" },
  { label: "x²", insert: "^2", tone: "muted" },
  { label: "xʸ", insert: "^", tone: "muted" },
  { label: "π", insert: "π", tone: "muted" },
  { label: "e", insert: "e", tone: "muted" },
  { label: "%", insert: "%", tone: "muted" },
  { label: "n!", insert: "!", tone: "muted" },
]

export function CalculatorTool() {
  const [mode, setMode] = useState<"standard" | "scientific">("standard")
  const [angleMode, setAngleMode] = useState<AngleMode>("deg")
  const [expression, setExpression] = useState("")
  const [preview, setPreview] = useState("0")
  const [error, setError] = useState<string | null>(null)
  const [justEvaluated, setJustEvaluated] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])

  const computePreview = useCallback(
    (expr: string, currentAngleMode: AngleMode) => {
      if (!expr.trim()) {
        setPreview("0")
        return
      }
      try {
        const value = evaluateExpression(expr, currentAngleMode)
        setPreview(formatCalculatorNumber(value))
      } catch {
        // Mientras se escribe una expresión incompleta, mantenemos la vista previa anterior.
      }
    },
    []
  )

  const handleInsert = useCallback(
    (token: string) => {
      setError(null)
      setExpression((prev) => {
        const isOperator = /^[+\-×÷^%!]$/.test(token)
        const next =
          justEvaluated && !isOperator ? token : `${prev}${token}`
        computePreview(next, angleMode)
        return next
      })
      setJustEvaluated(false)
    },
    [angleMode, computePreview, justEvaluated]
  )

  const handleClear = useCallback(() => {
    setExpression("")
    setPreview("0")
    setError(null)
    setJustEvaluated(false)
  }, [])

  const handleBackspace = useCallback(() => {
    setError(null)
    setJustEvaluated(false)
    setExpression((prev) => {
      const next = prev.slice(0, -1)
      computePreview(next, angleMode)
      return next
    })
  }, [angleMode, computePreview])

  const handleToggleSign = useCallback(() => {
    setError(null)
    setJustEvaluated(false)
    setExpression((prev) => {
      if (!prev) return "-"
      const next = prev.startsWith("-") ? prev.slice(1) : `-${prev}`
      computePreview(next, angleMode)
      return next
    })
  }, [angleMode, computePreview])

  const handleEvaluate = useCallback(() => {
    if (!expression.trim()) return
    try {
      const numeric = evaluateExpression(expression, angleMode)
      const formatted = formatCalculatorNumber(numeric)
      setHistory((prev) => [
        { id: Date.now(), expression, result: formatted },
        ...prev.slice(0, 19),
      ])
      setExpression(formatted)
      setPreview(formatted)
      setError(null)
      setJustEvaluated(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo evaluar la expresión."
      )
    }
  }, [angleMode, expression])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return

      if (/^[0-9.()]$/.test(event.key)) {
        event.preventDefault()
        handleInsert(event.key)
      } else if (event.key === "+") {
        event.preventDefault()
        handleInsert("+")
      } else if (event.key === "-") {
        event.preventDefault()
        handleInsert("−")
      } else if (event.key === "*") {
        event.preventDefault()
        handleInsert("×")
      } else if (event.key === "/") {
        event.preventDefault()
        handleInsert("÷")
      } else if (event.key === "^" || event.key === "%") {
        event.preventDefault()
        handleInsert(event.key)
      } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault()
        handleEvaluate()
      } else if (event.key === "Backspace") {
        event.preventDefault()
        handleBackspace()
      } else if (event.key === "Escape") {
        event.preventDefault()
        handleClear()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleBackspace, handleClear, handleEvaluate, handleInsert])

  async function copyResult() {
    const valueToCopy = preview || expression || "0"
    try {
      await navigator.clipboard.writeText(valueToCopy)
      toast.success("Resultado copiado al portapapeles.")
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  function handleKeyPress(btn: CalcButton) {
    if (btn.action === "clear") return handleClear()
    if (btn.action === "backspace") return handleBackspace()
    if (btn.action === "equals") return handleEvaluate()
    if (btn.action === "sign") return handleToggleSign()
    if (btn.insert) handleInsert(btn.insert)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
      <GlassPanel className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={mode}
            onValueChange={(value) =>
              setMode(value === "scientific" ? "scientific" : "standard")
            }
          >
            <TabsList>
              <TabsTrigger value="standard">Estándar</TabsTrigger>
              <TabsTrigger value="scientific">Científica</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            {mode === "scientific" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const next = angleMode === "deg" ? "rad" : "deg"
                  setAngleMode(next)
                  computePreview(expression, next)
                }}
              >
                {angleMode === "deg" ? "Grados (DEG)" : "Radianes (RAD)"}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleBackspace}
              aria-label="Borrar último carácter"
            >
              <Delete className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={copyResult}
              aria-label="Copiar resultado"
            >
              <Copy className="size-4" />
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-foreground/10 bg-background/60 p-4 text-right">
          <div className="min-h-6 break-all font-mono text-sm text-muted-foreground">
            {expression || "0"}
          </div>
          <div
            className="mt-1 truncate font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl"
            aria-live="polite"
          >
            {preview}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>

        {mode === "scientific" && (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {SCIENTIFIC_KEYS.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => handleKeyPress(btn)}
                className="flex h-10 items-center justify-center rounded-lg border border-foreground/10 bg-foreground/[0.04] font-mono text-xs font-medium text-foreground/90 transition-colors hover:border-brand-cyan/40 hover:bg-brand-cyan/10 active:scale-[0.98]"
              >
                {btn.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2.5">
          {STANDARD_KEYS.map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => handleKeyPress(btn)}
              className={cn(
                "flex h-13 items-center justify-center rounded-xl border text-lg font-medium transition-all active:scale-[0.98]",
                btn.tone === "accent"
                  ? "border-transparent bg-brand-gradient text-white shadow-md shadow-brand-violet/25 hover:opacity-95"
                  : btn.tone === "operator"
                    ? "border-brand-violet/25 bg-brand-violet/10 text-brand-violet hover:bg-brand-violet/20 dark:text-violet-300"
                    : btn.tone === "muted"
                      ? "border-foreground/10 bg-foreground/[0.04] text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                      : "border-foreground/10 bg-card/70 text-foreground hover:border-foreground/20 hover:bg-foreground/5"
              )}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          También puedes escribir directamente con el teclado (Enter para calcular,
          Backspace para borrar, Esc para limpiar).
        </p>
      </GlassPanel>

      <GlassPanel className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="size-4 text-brand-cyan" />
            <h2 className="font-semibold">Historial de sesión</h2>
          </div>
          {history.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setHistory([])}
              className="gap-1 text-muted-foreground"
            >
              <Trash2 className="size-3.5" />
              Limpiar
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-foreground/10 p-8 text-center">
            <p className="text-sm font-medium">Aún no hay cálculos</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tus operaciones recientes aparecerán aquí para reutilizarlas con un clic.
            </p>
          </div>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto pr-1 scrollbar-slim">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => {
                    setExpression(entry.result)
                    setPreview(entry.result)
                    setError(null)
                    setJustEvaluated(true)
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-foreground/10 bg-foreground/[0.02] px-3 py-2.5 text-left transition-colors hover:border-brand-cyan/40 hover:bg-foreground/[0.05]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {entry.expression}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-base font-semibold tabular-nums">
                      = {entry.result}
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    Usar
                  </Badge>
                </button>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>
    </div>
  )
}
