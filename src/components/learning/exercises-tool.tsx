"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { demoExercises, type DemoExercise } from "@/lib/learning/more-data"
import { cn } from "@/lib/utils"

const COMPLETED_STORAGE_KEY = "omnify.learning.completed-exercises.v1"

interface TestResultItem {
  label: string
  passed: boolean
  actual: string
  expected: string
  error?: string
  pending?: boolean
}

interface SandboxRunPayload {
  source: "omnify-exercise"
  runId: number
  results?: TestResultItem[]
  error?: string
}

function buildExerciseSandboxHtml(
  code: string,
  exercise: DemoExercise,
  runId: number
): string {
  const safeCode = JSON.stringify(code)
  const safeFnName = JSON.stringify(exercise.functionName)
  const safeTests = JSON.stringify(exercise.tests)

  return `<!doctype html>
<html>
  <head><meta charset="utf-8" /></head>
  <body>
    <script>
      (function () {
        var runId = ${runId};
        function send(payload) {
          window.parent.postMessage(
            Object.assign({ source: "omnify-exercise", runId: runId }, payload),
            "*"
          );
        }
        function serialize(val) {
          try {
            return JSON.stringify(val);
          } catch (e) {
            return String(val);
          }
        }
        try {
          var userCode = ${safeCode};
          var fnName = ${safeFnName};
          var tests = ${safeTests};
          var factory = new Function(userCode + "\\nreturn typeof " + fnName + " === 'function' ? " + fnName + " : null;");
          var targetFn = factory();
          if (typeof targetFn !== "function") {
            send({ error: "No se encontró la función " + fnName + "(...). Conserva su nombre original." });
            return;
          }
          var results = tests.map(function (t) {
            try {
              var actual = targetFn.apply(null, JSON.parse(JSON.stringify(t.args)));
              var actualStr = serialize(actual);
              var expectedStr = serialize(t.expected);
              return {
                label: t.label,
                passed: actualStr === expectedStr,
                actual: actualStr,
                expected: expectedStr
              };
            } catch (err) {
              return {
                label: t.label,
                passed: false,
                actual: "Error",
                expected: serialize(t.expected),
                error: err && err.message ? err.message : String(err)
              };
            }
          });
          send({ results: results });
        } catch (err) {
          send({ error: err && err.message ? err.message : String(err) });
        }
      })();
    </script>
  </body>
</html>`
}

export function ExercisesTool() {
  const [selectedId, setSelectedId] = useState(demoExercises[0]?.id ?? "")
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(demoExercises.map((ex) => [ex.id, ex.starterCode]))
  )
  const [completedIds, setCompletedIds] = useState<string[]>([])
  const [showHint, setShowHint] = useState(false)
  const [running, setRunning] = useState(false)
  const [sandboxDoc, setSandboxDoc] = useState<string>("")
  const [results, setResults] = useState<TestResultItem[] | null>(null)
  const [runError, setRunError] = useState<string | null>(null)

  const runCounterRef = useRef(0)
  const activeRunIdRef = useRef<number | null>(null)
  const timeoutRef = useRef<number | null>(null)
  const selectedIdRef = useRef(selectedId)

  useEffect(() => {
    selectedIdRef.current = selectedId
  }, [selectedId])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        setCompletedIds(parsed.filter((v): v is string => typeof v === "string"))
      }
    } catch {
      // Ignorar datos inválidos.
    }
  }, [])

  useEffect(() => {
    function handleMessage(event: MessageEvent<SandboxRunPayload>) {
      const data = event.data
      if (!data || data.source !== "omnify-exercise") return
      if (data.runId !== activeRunIdRef.current) return

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }

      setRunning(false)

      if (data.error) {
        setRunError(data.error)
        setResults(null)
        return
      }

      const nextResults = data.results ?? []
      setRunError(null)
      setResults(nextResults)

      const allPassed =
        nextResults.length > 0 && nextResults.every((item) => item.passed)
      if (allPassed) {
        const currentId = selectedIdRef.current
        setCompletedIds((prev) => {
          if (prev.includes(currentId)) return prev
          const next = [...prev, currentId]
          try {
            window.localStorage.setItem(
              COMPLETED_STORAGE_KEY,
              JSON.stringify(next)
            )
          } catch {
            // Ignorar errores de cuota.
          }
          return next
        })
        toast.success("¡Excelente! Todos los casos de prueba pasaron.")
      } else {
        toast.info("Algunos casos fallaron. Revisa el detalle abajo.")
      }
    }

    window.addEventListener("message", handleMessage)
    return () => {
      window.removeEventListener("message", handleMessage)
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const currentExercise = useMemo(
    () =>
      demoExercises.find((ex) => ex.id === selectedId) ?? demoExercises[0]!,
    [selectedId]
  )

  const currentCode =
    drafts[currentExercise.id] ?? currentExercise.starterCode

  function selectExercise(id: string) {
    setSelectedId(id)
    setShowHint(false)
    setResults(null)
    setRunError(null)
  }

  function updateCode(nextCode: string) {
    setDrafts((prev) => ({ ...prev, [currentExercise.id]: nextCode }))
  }

  function handleRunTests() {
    runCounterRef.current += 1
    const runId = runCounterRef.current
    activeRunIdRef.current = runId
    setRunning(true)
    setRunError(null)
    setResults(null)

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = window.setTimeout(() => {
      if (activeRunIdRef.current === runId) {
        setRunning(false)
        setRunError(
          "La ejecución excedió el tiempo límite (3s). Revisa si hay un bucle infinito."
        )
        setSandboxDoc("")
      }
    }, 3000)

    setSandboxDoc(buildExerciseSandboxHtml(currentCode, currentExercise, runId))
  }

  function handleLoadSolution() {
    updateCode(currentExercise.solution)
    toast.info("Solución de referencia cargada. Presiona Probar solución.")
  }

  function handleResetCode() {
    updateCode(currentExercise.starterCode)
    setResults(null)
    setRunError(null)
    toast.info("Código restaurado al estado inicial.")
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span>Retos de JavaScript</span>
          <span>
            Resueltos: {completedIds.length}/{demoExercises.length}
          </span>
        </div>

        {demoExercises.map((exercise) => {
          const active = exercise.id === currentExercise.id
          const done = completedIds.includes(exercise.id)
          return (
            <button
              key={exercise.id}
              type="button"
              onClick={() => selectExercise(exercise.id)}
              className={cn(
                "w-full rounded-2xl border p-4 text-left transition-all",
                active
                  ? "border-amber-500/45 bg-amber-500/10 shadow-sm"
                  : "border-foreground/10 bg-foreground/[0.025] hover:border-foreground/20 hover:bg-foreground/[0.04]"
              )}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge variant="secondary" className="text-[11px]">
                  {exercise.category}
                </Badge>
                {done && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-3.5" />
                    Resuelto
                  </span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                {exercise.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Nivel: {exercise.level} · {exercise.tests.length} pruebas
              </p>
            </button>
          )
        })}
      </div>

      <div className="space-y-5">
        <GlassPanel className="space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{currentExercise.category}</Badge>
                <Badge variant="outline">{currentExercise.level}</Badge>
                {completedIds.includes(currentExercise.id) && (
                  <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300">
                    Completado
                  </Badge>
                )}
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                {currentExercise.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {currentExercise.description}
              </p>
            </div>
          </div>

          <CodeEditorPane
            label={`${currentExercise.functionName}.js`}
            languageBadge="JavaScript"
            value={currentCode}
            onChange={updateCode}
            minHeightClass="h-64"
            downloadFilename={`${currentExercise.functionName}.js`}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                onClick={handleRunTests}
                disabled={running}
                className="gap-1.5"
              >
                <Play className="size-4" />
                {running ? "Ejecutando pruebas..." : "Probar solución"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowHint((prev) => !prev)}
                className="gap-1.5"
              >
                <Lightbulb className="size-4" />
                {showHint ? "Ocultar pista" : "Ver pista"}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleLoadSolution}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Eye className="size-4" />
                Ver solución
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetCode}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-4" />
                Reiniciar
              </Button>
            </div>
          </div>

          {showHint && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{currentExercise.hint}</span>
            </div>
          )}
        </GlassPanel>

        <GlassPanel className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              Casos de prueba (entorno aislado)
            </h3>
            {results && (
              <span className="font-mono text-xs text-muted-foreground">
                {results.filter((r) => r.passed).length}/{results.length}{" "}
                aprobados
              </span>
            )}
          </div>

          {runError && (
            <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 font-mono text-xs text-destructive">
              {runError}
            </div>
          )}

          <div className="space-y-2">
            {(results ??
              currentExercise.tests.map(
                (test): TestResultItem => ({
                  label: test.label,
                  passed: false,
                  actual: "Sin ejecutar",
                  expected: JSON.stringify(test.expected),
                  pending: true,
                })
              )).map((item) => {
              const isPending = Boolean(item.pending)
              return (
                <div
                  key={item.label}
                  className={cn(
                    "flex flex-col gap-1.5 rounded-xl border p-3 text-xs sm:flex-row sm:items-center sm:justify-between",
                    isPending
                      ? "border-foreground/10 bg-foreground/[0.02]"
                      : item.passed
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : "border-rose-500/30 bg-rose-500/10"
                  )}
                >
                  <div className="flex items-center gap-2 font-mono font-medium text-foreground">
                    {isPending ? (
                      <span className="size-2 rounded-full bg-muted-foreground/50" />
                    ) : item.passed ? (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="size-4 shrink-0 text-rose-500" />
                    )}
                    <span>{item.label}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
                    <span>Esperado: {item.expected}</span>
                    {!isPending && (
                      <span className="text-foreground">
                        Obtenido: {item.error ? `Error (${item.error})` : item.actual}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </GlassPanel>

        {sandboxDoc && (
          <iframe
            key={sandboxDoc.slice(-64) + runCounterRef.current}
            title="Sandbox de evaluación de ejercicios"
            sandbox="allow-scripts"
            srcDoc={sandboxDoc}
            className="hidden"
          />
        )}
      </div>
    </div>
  )
}
