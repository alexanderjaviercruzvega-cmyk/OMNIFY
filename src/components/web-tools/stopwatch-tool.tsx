"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Copy, Flag, Pause, Play, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface LapEntry {
  number: number
  splitMs: number
  totalMs: number
}

function formatMs(ms: number) {
  const safe = Math.max(0, Math.floor(ms))
  const hours = Math.floor(safe / 3_600_000)
  const minutes = Math.floor((safe % 3_600_000) / 60_000)
  const seconds = Math.floor((safe % 60_000) / 1000)
  const millis = safe % 1000

  const base = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`
  return hours > 0 ? `${String(hours).padStart(2, "0")}:${base}` : base
}

export function StopwatchTool() {
  const [elapsedMs, setElapsedMs] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState<LapEntry[]>([])

  const startTimeRef = useRef<number | null>(null)
  const accumulatedRef = useRef(0)
  const rafRef = useRef<number | null>(null)

  const toggleStartPause = useCallback(() => {
    if (running) {
      if (startTimeRef.current !== null) {
        accumulatedRef.current += performance.now() - startTimeRef.current
        setElapsedMs(accumulatedRef.current)
      }
      startTimeRef.current = null
      setRunning(false)
      return
    }
    startTimeRef.current = performance.now()
    setRunning(true)
  }, [running])

  const recordLap = useCallback(() => {
    const current =
      running && startTimeRef.current !== null
        ? accumulatedRef.current + (performance.now() - startTimeRef.current)
        : accumulatedRef.current
    if (current <= 0) return

    setLaps((prev) => {
      const prevTotal = prev[0]?.totalMs ?? 0
      const nextEntry: LapEntry = {
        number: prev.length + 1,
        splitMs: current - prevTotal,
        totalMs: current,
      }
      return [nextEntry, ...prev]
    })
  }, [running])

  const reset = useCallback(() => {
    setRunning(false)
    startTimeRef.current = null
    accumulatedRef.current = 0
    setElapsedMs(0)
    setLaps([])
  }, [])

  useEffect(() => {
    if (!running) return
    const loop = () => {
      if (startTimeRef.current !== null) {
        setElapsedMs(accumulatedRef.current + (performance.now() - startTimeRef.current))
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [running])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      ) {
        return
      }
      if (event.code === "Space") {
        event.preventDefault()
        toggleStartPause()
      } else if (event.key.toLowerCase() === "l") {
        event.preventDefault()
        recordLap()
      } else if (event.key.toLowerCase() === "r") {
        event.preventDefault()
        reset()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [recordLap, reset, toggleStartPause])

  const fastestSplit =
    laps.length >= 2 ? Math.min(...laps.map((l) => l.splitMs)) : null
  const slowestSplit =
    laps.length >= 2 ? Math.max(...laps.map((l) => l.splitMs)) : null

  async function copyLaps() {
    if (laps.length === 0) return
    const text = [...laps]
      .reverse()
      .map(
        (lap) =>
          `Vuelta ${lap.number}: parcial ${formatMs(lap.splitMs)} | total ${formatMs(lap.totalMs)}`
      )
      .join("\n")
    await navigator.clipboard.writeText(text)
    toast.success("Vueltas copiadas al portapapeles.")
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,1fr)]">
      <GlassPanel className="flex flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="space-y-1">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Precisión en milisegundos
          </p>
          <p className="font-mono text-4xl font-semibold tracking-tight tabular-nums sm:text-6xl">
            {formatMs(elapsedMs)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            size="lg"
            onClick={toggleStartPause}
            className="h-11 gap-2 px-6"
          >
            {running ? (
              <>
                <Pause className="size-4" />
                Pausar
              </>
            ) : (
              <>
                <Play className="size-4" />
                {elapsedMs > 0 ? "Reanudar" : "Iniciar"}
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={recordLap}
            disabled={elapsedMs === 0}
            className="h-11 gap-1.5 px-5"
          >
            <Flag className="size-4" />
            Vuelta
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={reset}
            disabled={elapsedMs === 0 && laps.length === 0}
            className="h-11 gap-1.5 px-4 text-muted-foreground"
          >
            <RotateCcw className="size-4" />
            Reiniciar
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Atajos: <kbd className="rounded border px-1 font-mono text-[10px]">Espacio</kbd> iniciar/pausar ·{" "}
          <kbd className="rounded border px-1 font-mono text-[10px]">L</kbd> vuelta ·{" "}
          <kbd className="rounded border px-1 font-mono text-[10px]">R</kbd> reiniciar
        </p>
      </GlassPanel>

      <GlassPanel className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">Registro de vueltas</h2>
            <Badge variant="secondary">{laps.length}</Badge>
          </div>
          {laps.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void copyLaps()}
              className="gap-1"
            >
              <Copy className="size-3.5" />
              Copiar
            </Button>
          )}
        </div>

        {laps.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-foreground/10 p-8 text-center">
            <p className="text-sm font-medium">Sin vueltas registradas</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Inicia el cronómetro y pulsa <strong>Vuelta</strong> para comparar
              tiempos parciales.
            </p>
          </div>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto pr-1 scrollbar-slim">
            {laps.map((lap) => (
              <li
                key={lap.number}
                className="flex items-center justify-between gap-3 rounded-lg border border-foreground/10 bg-foreground/[0.02] px-3.5 py-2.5 font-mono text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">#{lap.number}</span>
                  {fastestSplit === lap.splitMs && (
                    <Badge className="bg-emerald-500/15 text-[10px] text-emerald-600 dark:text-emerald-300">
                      Más rápida
                    </Badge>
                  )}
                  {slowestSplit === lap.splitMs && (
                    <Badge variant="secondary" className="text-[10px]">
                      Más lenta
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="text-muted-foreground">
                    +{formatMs(lap.splitMs)}
                  </span>
                  <span className="font-semibold">{formatMs(lap.totalMs)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>
    </div>
  )
}
