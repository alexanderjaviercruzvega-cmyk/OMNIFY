"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Clock, Copy } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { demoTutorials } from "@/lib/learning/data"
import { cn } from "@/lib/utils"

export function TutorialsTool() {
  const [selectedId, setSelectedId] = useState(demoTutorials[0].id)
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({})

  const active =
    demoTutorials.find((item) => item.id === selectedId) ?? demoTutorials[0]

  const doneCount = active.steps.filter(
    (_, idx) => checkedSteps[`${active.id}-${idx}`]
  ).length
  const pct = Math.round((doneCount / active.steps.length) * 100)

  function toggleStep(key: string) {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.5fr)]">
      <div className="space-y-2.5">
        {demoTutorials.map((tutorial) => {
          const isSelected = tutorial.id === active.id
          return (
            <button
              key={tutorial.id}
              type="button"
              onClick={() => setSelectedId(tutorial.id)}
              className="block w-full text-left"
            >
              <GlassPanel
                className={cn(
                  "space-y-2 p-4 transition-colors",
                  isSelected
                    ? "border-amber-500/45 bg-amber-500/10"
                    : "hover:border-foreground/20"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {tutorial.category}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="size-3" />
                    {tutorial.readTime}
                  </span>
                </div>
                <h3 className="text-sm font-semibold leading-snug">
                  {tutorial.title}
                </h3>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {tutorial.summary}
                </p>
              </GlassPanel>
            </button>
          )
        })}
      </div>

      <GlassPanel className="space-y-5 p-5 sm:p-6">
        <div className="space-y-2 border-b border-foreground/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{active.category}</Badge>
            <Badge variant="secondary">{active.level}</Badge>
            <span className="text-xs text-muted-foreground">
              Lectura estimada: {active.readTime}
            </span>
          </div>
          <h2 className="text-xl font-semibold">{active.title}</h2>
          <p className="text-sm text-muted-foreground">{active.summary}</p>
          <div className="flex items-center justify-between pt-2 text-xs">
            <span className="text-muted-foreground">
              Pasos verificados: {doneCount} de {active.steps.length}
            </span>
            <span className="font-mono font-semibold">{pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full bg-linear-to-r from-amber-500 to-orange-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <ol className="space-y-4">
          {active.steps.map((step, index) => {
            const key = `${active.id}-${index}`
            const checked = Boolean(checkedSteps[key])

            return (
              <li
                key={key}
                className={cn(
                  "space-y-2.5 rounded-xl border p-4 transition-colors",
                  checked
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-foreground/10 bg-foreground/[0.02]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleStep(key)}
                      aria-label={`Marcar paso ${index + 1}`}
                      className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground"
                    >
                      {checked ? (
                        <CheckCircle2 className="size-5 text-emerald-500" />
                      ) : (
                        <Circle className="size-5" />
                      )}
                    </button>
                    <div>
                      <h3 className="text-sm font-semibold">
                        Paso {index + 1}: {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                </div>

                {step.code && (
                  <div className="relative rounded-lg border border-foreground/10 bg-background/80 p-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Copiar ejemplo"
                      onClick={async () => {
                        await navigator.clipboard.writeText(step.code ?? "")
                        toast.success("Fragmento copiado.")
                      }}
                      className="absolute top-2 right-2"
                    >
                      <Copy className="size-3.5" />
                    </Button>
                    <pre className="overflow-x-auto pr-8 font-mono text-xs leading-relaxed">
                      <code>{step.code}</code>
                    </pre>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </GlassPanel>
    </div>
  )
}
