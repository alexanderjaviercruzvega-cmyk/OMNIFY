"use client"

import { useEffect, useMemo, useState } from "react"
import { BookOpen, CheckCircle2, Circle, Clock, Search } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { demoCourses, type LearningLevel } from "@/lib/learning/data"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "omnify.learning.completed-lessons.v1"

export function CoursesTool() {
  const [search, setSearch] = useState("")
  const [levelFilter, setLevelFilter] = useState<LearningLevel | "Todos">("Todos")
  const [selectedId, setSelectedId] = useState(demoCourses[0].id)
  const [completedIds, setCompletedIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as string[]
        if (Array.isArray(parsed)) setCompletedIds(parsed)
      }
    } catch {
      // Ignora almacenamiento bloqueado.
    }
  }, [])

  function toggleLesson(lessonId: string) {
    setCompletedIds((prev) => {
      const exists = prev.includes(lessonId)
      const next = exists
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId]
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignora error de almacenamiento.
      }
      return next
    })
  }

  const completedSet = useMemo(() => new Set(completedIds), [completedIds])

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase()
    return demoCourses.filter((course) => {
      if (levelFilter !== "Todos" && course.level !== levelFilter) return false
      if (!q) return true
      return `${course.title} ${course.category} ${course.description}`
        .toLowerCase()
        .includes(q)
    })
  }, [levelFilter, search])

  const activeCourse =
    demoCourses.find((c) => c.id === selectedId) ?? demoCourses[0]

  const activeCompleted = activeCourse.lessons.filter((lesson) =>
    completedSet.has(lesson.id)
  ).length
  const activePct = Math.round(
    (activeCompleted / activeCourse.lessons.length) * 100
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["Todos", "Principiante", "Intermedio", "Avanzado"] as const).map(
            (lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  levelFilter === lvl
                    ? "border-amber-500/45 bg-amber-500/15 text-foreground"
                    : "border-foreground/10 text-muted-foreground hover:text-foreground"
                )}
              >
                {lvl}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cursos..."
            className="h-9 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.95fr)_minmax(0,1.45fr)]">
        <div className="space-y-2.5">
          {filteredCourses.length === 0 ? (
            <GlassPanel className="p-8 text-center text-sm text-muted-foreground">
              No se encontraron cursos con ese filtro.
            </GlassPanel>
          ) : (
            filteredCourses.map((course) => {
              const done = course.lessons.filter((l) =>
                completedSet.has(l.id)
              ).length
              const pct = Math.round((done / course.lessons.length) * 100)
              const selected = course.id === activeCourse.id

              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setSelectedId(course.id)}
                  className="block w-full text-left"
                >
                  <GlassPanel
                    className={cn(
                      "space-y-2.5 p-4 transition-colors",
                      selected
                        ? "border-amber-500/45 bg-amber-500/10"
                        : "hover:border-foreground/20"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold leading-snug">
                        {course.title}
                      </h3>
                      <Badge variant="secondary" className="shrink-0 text-[10px]">
                        {course.level}
                      </Badge>
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {course.description}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {course.duration} · {course.lessons.length} lecciones
                      </span>
                      <span className="font-mono font-medium">{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-amber-500 to-orange-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </GlassPanel>
                </button>
              )
            })
          )}
        </div>

        <GlassPanel className="space-y-5 p-5 sm:p-6">
          <div className="space-y-2 border-b border-foreground/10 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{activeCourse.category}</Badge>
              <Badge variant="secondary">{activeCourse.level}</Badge>
              <span className="text-xs text-muted-foreground">
                {activeCourse.duration}
              </span>
            </div>
            <h2 className="text-xl font-semibold">{activeCourse.title}</h2>
            <p className="text-sm text-muted-foreground">
              {activeCourse.description}
            </p>
            <div className="flex items-center justify-between pt-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <BookOpen className="size-3.5 text-amber-500" />
                Progreso: {activeCompleted} de {activeCourse.lessons.length}{" "}
                lecciones completadas
              </span>
              <span className="font-mono font-semibold">{activePct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-amber-500 to-orange-500 transition-all"
                style={{ width: `${activePct}%` }}
              />
            </div>
          </div>

          <ul className="space-y-3">
            {activeCourse.lessons.map((lesson, idx) => {
              const isDone = completedSet.has(lesson.id)
              return (
                <li
                  key={lesson.id}
                  className={cn(
                    "rounded-xl border p-4 transition-colors",
                    isDone
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-foreground/10 bg-foreground/[0.02]"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          0{idx + 1}
                        </span>
                        <h3 className="text-sm font-semibold">{lesson.title}</h3>
                        <span className="text-xs text-muted-foreground">
                          · {lesson.duration}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {lesson.summary}
                      </p>
                      <p className="rounded-lg bg-foreground/[0.04] px-3 py-2 text-xs text-foreground/90">
                        <strong>Idea clave:</strong> {lesson.keyPoint}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant={isDone ? "secondary" : "outline"}
                      size="xs"
                      onClick={() => {
                        toggleLesson(lesson.id)
                        if (!isDone) {
                          toast.success(`Lección "${lesson.title}" completada.`)
                        }
                      }}
                      className="shrink-0 gap-1"
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="size-3.5 text-emerald-500" />
                          Lista
                        </>
                      ) : (
                        <>
                          <Circle className="size-3.5" />
                          Completar
                        </>
                      )}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </GlassPanel>
      </div>
    </div>
  )
}
