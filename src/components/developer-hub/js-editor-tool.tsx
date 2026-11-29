"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Play, Sparkles, Terminal, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCode } from "@/lib/developer-hub/formatter"
import {
  buildJsSandboxDoc,
  type SandboxLogMessage,
} from "@/lib/developer-hub/sandbox-preview"
import { cn } from "@/lib/utils"

interface ConsoleEntry {
  id: number
  level: "log" | "info" | "warn" | "error"
  message: string
}

const JS_EXAMPLES = [
  {
    id: "arrays",
    name: "Arrays y objetos",
    code: `const herramientas = [
  { nombre: "Calculadora", fase: 3, activa: true },
  { nombre: "Validador JSON", fase: 4, activa: true },
  { nombre: "Asistente IA", fase: 5, activa: false },
];

const activas = herramientas.filter((item) => item.activa);
console.log("Herramientas activas:", activas.length);
console.info(activas.map((item) => item.nombre));`,
  },
  {
    id: "async",
    name: "Async / Promise",
    code: `function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

console.log("Iniciando tarea asíncrona...");
await esperar(250);
console.info("Tarea completada después de 250 ms.");`,
  },
  {
    id: "algo",
    name: "Fibonacci",
    code: `function fibonacci(n) {
  const seq = [0, 1];
  for (let i = 2; i < n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq.slice(0, n);
}

console.log("Primeros 10 números:", fibonacci(10));`,
  },
]

export function JsEditorTool() {
  const [code, setCode] = useState(JS_EXAMPLES[0].code)
  const [logs, setLogs] = useState<ConsoleEntry[]>([])
  const [sandboxDoc, setSandboxDoc] = useState<string>("")
  const [runKey, setRunKey] = useState(0)
  const [running, setRunning] = useState(false)
  const [lastDuration, setLastDuration] = useState<number | null>(null)

  const activeRunIdRef = useRef(0)
  const entryCounterRef = useRef(0)

  const runCode = useCallback(() => {
    const nextRunId = activeRunIdRef.current + 1
    activeRunIdRef.current = nextRunId
    setLogs([])
    setLastDuration(null)
    setRunning(true)
    setRunKey(nextRunId)
    setSandboxDoc(buildJsSandboxDoc(code, nextRunId))
  }, [code])

  useEffect(() => {
    function onMessage(event: MessageEvent<SandboxLogMessage>) {
      const data = event.data
      if (
        !data ||
        data.source !== "omnify-sandbox" ||
        data.runId !== activeRunIdRef.current
      ) {
        return
      }

      if (data.level === "done") {
        setRunning(false)
        if (typeof data.durationMs === "number") {
          setLastDuration(data.durationMs)
        }
        return
      }

      const level = data.level
      entryCounterRef.current += 1
      const id = entryCounterRef.current
      const message = data.args.join(" ")
      setLogs((prev) => [...prev, { id, level, message }])
    }

    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  function handleFormat() {
    setCode(formatCode(code, "javascript", "2"))
    toast.success("Código JavaScript formateado.")
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {JS_EXAMPLES.map((example) => (
            <Button
              key={example.id}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                setCode(example.code)
                setLogs([])
                setLastDuration(null)
              }}
            >
              {example.name}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleFormat}
            className="gap-1.5"
          >
            <Sparkles className="size-3.5" />
            Formatear
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={runCode}
            className="gap-1.5"
          >
            <Play className="size-3.5" />
            Ejecutar (Ctrl + Enter)
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,1fr)]">
        <CodeEditorPane
          label="Editor JavaScript"
          languageBadge="JS"
          value={code}
          onChange={setCode}
          downloadFilename="script.js"
          minHeightClass="h-[26rem]"
          placeholder='console.log("Hola desde OMNIFY");'
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
              event.preventDefault()
              runCode()
            }
          }}
        />

        <GlassPanel className="flex h-[26rem] flex-col overflow-hidden xl:h-auto">
          <div className="flex items-center justify-between gap-2 border-b border-foreground/10 bg-foreground/[0.03] px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <Terminal className="size-4 text-brand-blue" />
              <span className="text-xs font-medium">Consola aislada</span>
              {running && (
                <Badge variant="secondary" className="text-[10px]">
                  Ejecutando…
                </Badge>
              )}
              {!running && lastDuration !== null && (
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {lastDuration} ms
                </Badge>
              )}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                setLogs([])
                setLastDuration(null)
              }}
              disabled={logs.length === 0}
              className="gap-1 text-muted-foreground"
            >
              <Trash2 className="size-3" />
              Limpiar
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 font-mono text-xs scrollbar-slim">
            {logs.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center font-sans">
                <p className="text-sm font-medium">Sin salida todavía</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pulsa <strong>Ejecutar</strong> o presiona{" "}
                  <kbd className="rounded border border-border px-1 py-0.5 font-mono text-[10px]">
                    Ctrl + Enter
                  </kbd>{" "}
                  para ejecutar tu código en un entorno sandbox seguro.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {logs.map((entry) => (
                  <li
                    key={entry.id}
                    className={cn(
                      "rounded-lg border px-3 py-2 whitespace-pre-wrap break-words",
                      entry.level === "error"
                        ? "border-destructive/30 bg-destructive/10 text-destructive"
                        : entry.level === "warn"
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : entry.level === "info"
                            ? "border-brand-cyan/30 bg-brand-cyan/10 text-foreground"
                            : "border-foreground/10 bg-foreground/[0.03] text-foreground"
                    )}
                  >
                    <span className="mr-2 text-[10px] font-semibold uppercase opacity-70">
                      [{entry.level}]
                    </span>
                    {entry.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </GlassPanel>
      </div>

      {sandboxDoc && (
        <iframe
          key={runKey}
          title="Ejecución JavaScript aislada"
          sandbox="allow-scripts"
          srcDoc={sandboxDoc}
          className="hidden"
          aria-hidden="true"
        />
      )}
    </div>
  )
}
