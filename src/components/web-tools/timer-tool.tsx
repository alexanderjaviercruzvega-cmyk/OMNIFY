"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import {
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

const PRESETS = [
  { label: "1 min", seconds: 60 },
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
  { label: "15 min", seconds: 900 },
  { label: "Pomodoro · 25 min", seconds: 1500 },
  { label: "45 min", seconds: 2700 },
]

function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.ceil(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":")
}

function playCompletionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = freq

      const startAt = ctx.currentTime + index * 0.14
      gain.gain.setValueAtTime(0.001, startAt)
      gain.gain.exponentialRampToValueAtTime(0.18, startAt + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.45)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(startAt)
      osc.stop(startAt + 0.48)
    })

    window.setTimeout(() => {
      void ctx.close()
    }, 1500)
  } catch {
    // Algunos navegadores restringen audio si no hubo interacción previa.
  }
}

export function TimerTool() {
  const [hoursInput, setHoursInput] = useState(0)
  const [minutesInput, setMinutesInput] = useState(5)
  const [secondsInput, setSecondsInput] = useState(0)

  const [totalMs, setTotalMs] = useState(5 * 60 * 1000)
  const [remainingMs, setRemainingMs] = useState(5 * 60 * 1000)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)

  const endAtRef = useRef<number | null>(null)

  const applyCustomTime = useCallback(
    (h: number, m: number, s: number) => {
      const safeH = Math.max(0, Math.min(23, Math.floor(h) || 0))
      const safeM = Math.max(0, Math.min(59, Math.floor(m) || 0))
      const safeS = Math.max(0, Math.min(59, Math.floor(s) || 0))
      const ms = (safeH * 3600 + safeM * 60 + safeS) * 1000

      setRunning(false)
      setFinished(false)
      endAtRef.current = null
      setHoursInput(safeH)
      setMinutesInput(safeM)
      setSecondsInput(safeS)
      setTotalMs(ms)
      setRemainingMs(ms)
    },
    []
  )

  useEffect(() => {
    if (!running) return

    const tick = () => {
      if (endAtRef.current === null) return
      const nextRemaining = Math.max(0, endAtRef.current - Date.now())
      setRemainingMs(nextRemaining)

      if (nextRemaining <= 0) {
        setRunning(false)
        setFinished(true)
        endAtRef.current = null
        if (soundEnabled) playCompletionChime()
        toast.success("¡Tiempo completado!", {
          description: "El temporizador llegó a 00:00:00.",
        })
      }
    }

    const intervalId = window.setInterval(tick, 100)
    return () => window.clearInterval(intervalId)
  }, [running, soundEnabled])

  useEffect(() => {
    if (!running) {
      document.title = "Temporizador · OMNIFY"
      return
    }
    document.title = `${formatDuration(remainingMs / 1000)} · Temporizador · OMNIFY`
    return () => {
      document.title = "Temporizador · OMNIFY"
    }
  }, [remainingMs, running])

  function handleStartPause() {
    if (running) {
      if (endAtRef.current !== null) {
        setRemainingMs(Math.max(0, endAtRef.current - Date.now()))
      }
      endAtRef.current = null
      setRunning(false)
      return
    }

    const baseMs = remainingMs > 0 ? remainingMs : totalMs
    if (baseMs <= 0) {
      toast.info("Configura al menos 1 segundo para iniciar el temporizador.")
      return
    }
    setFinished(false)
    setRemainingMs(baseMs)
    endAtRef.current = Date.now() + baseMs
    setRunning(true)
  }

  function handleReset() {
    setRunning(false)
    setFinished(false)
    endAtRef.current = null
    setRemainingMs(totalMs)
  }

  function handleAddMinute() {
    const extra = 60 * 1000
    setFinished(false)
    setTotalMs((prev) => prev + extra)
    setRemainingMs((prev) => prev + extra)
    if (running && endAtRef.current !== null) {
      endAtRef.current += extra
    }
  }

  function selectPreset(seconds: number) {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    applyCustomTime(h, m, s)
  }

  const progress = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0
  const radius = 92
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(300px,1fr)]">
      <GlassPanel className="flex flex-col items-center justify-center gap-6 p-6 sm:p-8">
        <div className="relative flex size-56 items-center justify-center sm:size-64">
          <svg
            viewBox="0 0 216 216"
            className="size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="108"
              cy="108"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-foreground/10"
            />
            <circle
              cx="108"
              cy="108"
              r={radius}
              fill="none"
              stroke="url(#omnify-timer-gradient)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-150"
            />
            <defs>
              <linearGradient
                id="omnify-timer-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="var(--brand-violet)" />
                <stop offset="55%" stopColor="var(--brand-blue)" />
                <stop offset="100%" stopColor="var(--brand-cyan)" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className={cn(
                "font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl",
                finished && "text-emerald-500"
              )}
              aria-live="off"
            >
              {formatDuration(remainingMs / 1000)}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              {running
                ? "En marcha"
                : finished
                  ? "Completado"
                  : remainingMs < totalMs && remainingMs > 0
                    ? "En pausa"
                    : "Listo para iniciar"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            size="lg"
            onClick={handleStartPause}
            className="h-10 gap-2 px-5"
          >
            {running ? (
              <>
                <Pause className="size-4" />
                Pausar
              </>
            ) : (
              <>
                <Play className="size-4" />
                {remainingMs < totalMs && remainingMs > 0
                  ? "Reanudar"
                  : "Iniciar"}
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleReset}
            className="h-10 gap-1.5 px-4"
          >
            <RotateCcw className="size-4" />
            Reiniciar
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleAddMinute}
            className="h-10 gap-1 px-3.5"
          >
            <Plus className="size-4" />1 min
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? "Silenciar aviso" : "Activar sonido"}
          >
            {soundEnabled ? (
              <Volume2 className="size-4" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      </GlassPanel>

      <div className="space-y-4">
        <GlassPanel className="space-y-4 p-5 sm:p-6">
          <h2 className="font-semibold">Accesos rápidos</h2>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => selectPreset(preset.seconds)}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  totalMs === preset.seconds * 1000 && !running
                    ? "border-brand-cyan/40 bg-brand-cyan/10 text-foreground"
                    : "border-foreground/10 bg-foreground/[0.02] text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-semibold">Duración personalizada</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Ajusta horas, minutos y segundos (se aplica al editar).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="timer-hours">Horas</Label>
              <Input
                id="timer-hours"
                type="number"
                min={0}
                max={23}
                value={hoursInput}
                onChange={(event) =>
                  applyCustomTime(
                    Number(event.target.value),
                    minutesInput,
                    secondsInput
                  )
                }
                className="h-10 font-mono text-center"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timer-minutes">Minutos</Label>
              <Input
                id="timer-minutes"
                type="number"
                min={0}
                max={59}
                value={minutesInput}
                onChange={(event) =>
                  applyCustomTime(
                    hoursInput,
                    Number(event.target.value),
                    secondsInput
                  )
                }
                className="h-10 font-mono text-center"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timer-seconds">Segundos</Label>
              <Input
                id="timer-seconds"
                type="number"
                min={0}
                max={59}
                value={secondsInput}
                onChange={(event) =>
                  applyCustomTime(
                    hoursInput,
                    minutesInput,
                    Number(event.target.value)
                  )
                }
                className="h-10 font-mono text-center"
              />
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
