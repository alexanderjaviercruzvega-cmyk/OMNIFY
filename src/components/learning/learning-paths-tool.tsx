"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Map as MapIcon,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { demoLearningPaths } from "@/lib/learning/more-data"
import { cn } from "@/lib/utils"

const PATH_PROGRESS_STORAGE_KEY = "omnify.learning.path-milestones.v1"

export function LearningPathsTool() {
  const [selectedPathId, setSelectedPathId] = useState(
    demoLearningPaths[0]?.id ?? ""
  )
  const [completedMilestones, setCompletedMilestones] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PATH_PROGRESS_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        setCompletedMilestones(
          parsed.filter((v): v is string => typeof v === "string")
        )
      }
    } catch {
      // Ignorar datos inválidos.
    }
  }, [])

  const selectedPath = useMemo(
    () =>
      demoLearningPaths.find((path) => path.id === selectedPathId) ??
      demoLearningPaths[0]!,
    [selectedPathId]
  )

  function persist(next: string[]) {
    setCompletedMilestones(next)
    try {
      window.localStorage.setItem(
        PATH_PROGRESS_STORAGE_KEY,
        JSON.stringify(next)
      )
    } catch {
      // Ignorar errores de cuota.
    }
  }

  function toggleMilestone(milestoneId: string) {
    const exists = completedMilestones.includes(milestoneId)
    const next = exists
      ? completedMilestones.filter((id) => id !== milestoneId)
      : [...completedMilestones, milestoneId]
    persist(next)
  }

  function resetCurrentPath() {
    const currentIds = new Set(selectedPath.milestones.map((m) => m.id))
    const next = completedMilestones.filter((id) => !currentIds.has(id))
    persist(next)
    toast.info("Progreso de esta ruta reiniciado.")
  }

  const completedInSelected = selectedPath.milestones.filter((m) =>
    completedMilestones.includes(m.id)
  ).length
  const selectedPercent = Math.round(
    (completedInSelected / Math.max(1, selectedPath.milestones.length)) * 100
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {demoLearningPaths.map((path) => {
          const doneCount = path.milestones.filter((m) =>
            completedMilestones.includes(m.id)
          ).length
          const percent = Math.round(
            (doneCount / Math.max(1, path.milestones.length)) * 100
          )
          const active = path.id === selectedPath.id

          return (
            <button
              key={path.id}
              type="button"
              onClick={() => setSelectedPathId(path.id)}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-5 text-left transition-all",
                active
                  ? "border-amber-500/45 bg-amber-500/10 shadow-sm"
                  : "border-foreground/10 bg-foreground/[0.025] hover:border-foreground/20 hover:bg-foreground/[0.04]"
              )}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary" className="text-[11px]">
                    {path.level}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="size-3.5" />
                    {path.estimatedTime}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-foreground">
                  {path.title}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {path.summary}
                </p>
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">
                    {doneCount}/{path.milestones.length} hitos
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {percent}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <GlassPanel className="space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground/10 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                <MapIcon className="size-3.5" />
                Ruta activa
              </span>
              <Badge variant="outline">{selectedPath.level}</Badge>
              <Badge variant="secondary">{selectedPath.estimatedTime}</Badge>
            </div>
            <h3 className="text-xl font-semibold text-foreground">
              {selectedPath.title}
            </h3>
            <p className="text-sm text-muted-foreground">
              {selectedPath.summary}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="font-mono text-lg font-semibold text-foreground">
                {selectedPercent}%
              </div>
              <div className="text-xs text-muted-foreground">
                {completedInSelected} de {selectedPath.milestones.length} hitos
              </div>
            </div>
            {completedInSelected > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={resetCurrentPath}
              >
                <RotateCcw className="size-3.5" />
                Reiniciar
              </Button>
            )}
          </div>
        </div>

        <ol className="space-y-3">
          {selectedPath.milestones.map((milestone, index) => {
            const done = completedMilestones.includes(milestone.id)
            return (
              <li
                key={milestone.id}
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                  done
                    ? "border-emerald-500/30 bg-emerald-500/[0.07]"
                    : "border-foreground/10 bg-foreground/[0.02]"
                )}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleMilestone(milestone.id)}
                    aria-label={
                      done
                        ? `Marcar "${milestone.title}" como pendiente`
                        : `Marcar "${milestone.title}" como completado`
                    }
                    className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {done ? (
                      <CheckCircle2 className="size-5 text-emerald-500" />
                    ) : (
                      <Circle className="size-5" />
                    )}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        Paso {index + 1}
                      </span>
                      <h4
                        className={cn(
                          "text-sm font-semibold",
                          done
                            ? "text-muted-foreground line-through"
                            : "text-foreground"
                        )}
                      >
                        {milestone.title}
                      </h4>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {milestone.description}
                    </p>
                  </div>
                </div>

                {milestone.href && (
                  <Link
                    href={milestone.href}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "shrink-0 gap-1.5 self-start sm:self-center"
                    )}
                  >
                    {milestone.cta ?? "Abrir herramienta"}
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </GlassPanel>
    </div>
  )
}
