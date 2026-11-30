"use client"

import { useEffect, useMemo, useState } from "react"
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Copy,
  Lightbulb,
  Search,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { demoGuides } from "@/lib/learning/more-data"
import { cn } from "@/lib/utils"

const READ_GUIDES_STORAGE_KEY = "omnify.learning.read-guides.v1"

export function GuidesTool() {
  const [search, setSearch] = useState("")
  const [topicFilter, setTopicFilter] = useState("Todas")
  const [selectedId, setSelectedId] = useState(demoGuides[0]?.id ?? "")
  const [readIds, setReadIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(READ_GUIDES_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        setReadIds(parsed.filter((v): v is string => typeof v === "string"))
      }
    } catch {
      // Ignorar datos corruptos en almacenamiento local.
    }
  }, [])

  const topics = useMemo(
    () => ["Todas", ...Array.from(new Set(demoGuides.map((g) => g.topic)))],
    []
  )

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase()
    return demoGuides.filter((guide) => {
      if (topicFilter !== "Todas" && guide.topic !== topicFilter) return false
      if (!q) return true
      const blockText = guide.blocks
        .map((b) => `${b.heading} ${b.body}`)
        .join(" ")
      return `${guide.title} ${guide.topic} ${guide.summary} ${blockText}`
        .toLowerCase()
        .includes(q)
    })
  }, [search, topicFilter])

  const selectedGuide =
    filteredGuides.find((g) => g.id === selectedId) ??
    filteredGuides[0] ??
    demoGuides[0]

  const isSelectedRead = selectedGuide
    ? readIds.includes(selectedGuide.id)
    : false

  function toggleRead(id: string) {
    setReadIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
      try {
        window.localStorage.setItem(
          READ_GUIDES_STORAGE_KEY,
          JSON.stringify(next)
        )
      } catch {
        // Ignorar errores de cuota.
      }
      toast.success(
        prev.includes(id)
          ? "Guía marcada como pendiente."
          : "Guía marcada como leída."
      )
      return next
    })
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      toast.success("Fragmento copiado al portapapeles.")
    } catch {
      toast.error("No se pudo copiar el fragmento.")
    }
  }

  return (
    <div className="space-y-5">
      <GlassPanel className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar guías, comandos o conceptos..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setTopicFilter(topic)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                topicFilter === topic
                  ? "border-amber-500/45 bg-amber-500/15 text-foreground"
                  : "border-foreground/10 bg-foreground/[0.03] text-muted-foreground hover:text-foreground"
              )}
            >
              {topic}
            </button>
          ))}
        </div>
      </GlassPanel>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
            <span>
              {filteredGuides.length}{" "}
              {filteredGuides.length === 1 ? "guía" : "guías"}
            </span>
            <span>
              Leídas: {readIds.length}/{demoGuides.length}
            </span>
          </div>

          {filteredGuides.length === 0 ? (
            <GlassPanel className="p-6 text-center text-sm text-muted-foreground">
              No se encontraron guías con ese filtro.
            </GlassPanel>
          ) : (
            filteredGuides.map((guide) => {
              const active = selectedGuide?.id === guide.id
              const read = readIds.includes(guide.id)
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedId(guide.id)}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left transition-all",
                    active
                      ? "border-amber-500/45 bg-amber-500/10 shadow-sm"
                      : "border-foreground/10 bg-foreground/[0.025] hover:border-foreground/20 hover:bg-foreground/[0.04]"
                  )}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="text-[11px]">
                      {guide.topic}
                    </Badge>
                    {read && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        Leída
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {guide.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {guide.summary}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Nivel: {guide.level}</span>
                    <span>{guide.blocks.length} secciones</span>
                  </div>
                </button>
              )
            })
          )}
        </div>

        {selectedGuide && (
          <GlassPanel className="space-y-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground/10 pb-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{selectedGuide.topic}</Badge>
                  <Badge variant="outline">{selectedGuide.level}</Badge>
                </div>
                <h2 className="text-xl font-semibold text-foreground">
                  {selectedGuide.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {selectedGuide.summary}
                </p>
              </div>

              <Button
                type="button"
                variant={isSelectedRead ? "secondary" : "default"}
                size="sm"
                className="gap-1.5"
                onClick={() => toggleRead(selectedGuide.id)}
              >
                {isSelectedRead ? (
                  <>
                    <CheckCircle2 className="size-4 text-emerald-500" />
                    Leída
                  </>
                ) : (
                  <>
                    <Circle className="size-4" />
                    Marcar como leída
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-6">
              {selectedGuide.blocks.map((block, index) => (
                <section key={block.heading} className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                      {index + 1}
                    </span>
                    <h3 className="text-base font-semibold text-foreground">
                      {block.heading}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {block.body}
                  </p>

                  {block.code && (
                    <div className="overflow-hidden rounded-xl border border-foreground/10 bg-background/80">
                      <div className="flex items-center justify-between border-b border-foreground/10 bg-foreground/[0.03] px-3 py-1.5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                          <BookOpen className="size-3.5" />
                          Ejemplo práctico
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          className="gap-1 text-xs"
                          onClick={() => copyCode(block.code!)}
                        >
                          <Copy className="size-3.5" />
                          Copiar
                        </Button>
                      </div>
                      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-6 text-foreground">
                        <code>{block.code}</code>
                      </pre>
                    </div>
                  )}

                  {block.tip && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>{block.tip}</span>
                    </div>
                  )}
                </section>
              ))}
            </div>
          </GlassPanel>
        )}
      </div>
    </div>
  )
}
