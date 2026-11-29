"use client"

import { useEffect, useMemo, useState } from "react"
import { Calendar, CheckCircle2, Circle, Clock3, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskAction,
} from "@/lib/actions/workspace"
import { readUserLocalData, writeUserLocalData } from "@/lib/workspace/local-store"
import type {
  StorageMode,
  TaskPriority,
  TaskStatus,
  WorkspaceProject,
  WorkspaceTask,
} from "@/lib/workspace/types"
import { cn } from "@/lib/utils"

interface TasksToolProps {
  userId: string
  storageMode: StorageMode
  initialTasks: WorkspaceTask[]
  initialProjects: WorkspaceProject[]
}

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  alta: "border-destructive/30 bg-destructive/10 text-destructive",
  media: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  baja: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
}

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  pendiente: "en_progreso",
  en_progreso: "completada",
  completada: "pendiente",
}

export function TasksTool({
  userId,
  storageMode,
  initialTasks,
  initialProjects,
}: TasksToolProps) {
  const [tasks, setTasks] = useState<WorkspaceTask[]>(initialTasks)
  const [projects, setProjects] = useState<WorkspaceProject[]>(initialProjects)
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "todas">("todas")
  const [search, setSearch] = useState("")
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState("")
  const [notes, setNotes] = useState("")
  const [priority, setPriority] = useState<TaskPriority>("media")
  const [dueDate, setDueDate] = useState("")
  const [projectId, setProjectId] = useState("")

  useEffect(() => {
    if (storageMode === "local") {
      setTasks(readUserLocalData<WorkspaceTask[]>(userId, "tasks", []))
      setProjects(readUserLocalData<WorkspaceProject[]>(userId, "projects", []))
    }
  }, [storageMode, userId])

  function saveLocal(next: WorkspaceTask[]) {
    setTasks(next)
    writeUserLocalData(userId, "tasks", next)
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    if (!title.trim()) return

    if (storageMode === "local") {
      const created: WorkspaceTask = {
        id: crypto.randomUUID(),
        projectId: projectId || null,
        title: title.trim(),
        notes: notes.trim(),
        status: "pendiente",
        priority,
        dueDate: dueDate || null,
        createdAt: new Date().toISOString(),
      }
      saveLocal([created, ...tasks])
      setTitle("")
      setNotes("")
      setDueDate("")
      toast.success("Tarea agregada.")
      return
    }

    setSaving(true)
    const res = await createTaskAction({
      title,
      notes,
      priority,
      dueDate: dueDate || null,
      projectId: projectId || null,
    })
    setSaving(false)

    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo crear la tarea.")
      return
    }

    setTasks((prev) => [res.data!, ...prev])
    setTitle("")
    setNotes("")
    setDueDate("")
    toast.success("Tarea guardada en tu cuenta.")
  }

  async function cycleStatus(task: WorkspaceTask) {
    const nextStatus = NEXT_STATUS[task.status]
    const next = tasks.map((item) =>
      item.id === task.id ? { ...item, status: nextStatus } : item
    )

    if (storageMode === "local") {
      saveLocal(next)
      return
    }

    setTasks(next)
    const res = await updateTaskAction(task.id, { status: nextStatus })
    if (!res.ok) toast.error(res.error ?? "No se pudo actualizar la tarea.")
  }

  async function handleDelete(id: string) {
    const next = tasks.filter((item) => item.id !== id)
    if (storageMode === "local") {
      saveLocal(next)
      toast.info("Tarea eliminada.")
      return
    }

    setTasks(next)
    const res = await deleteTaskAction(id)
    if (!res.ok) toast.error(res.error ?? "No se pudo eliminar la tarea.")
    else toast.info("Tarea eliminada.")
  }

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((item) => {
      if (statusFilter !== "todas" && item.status !== statusFilter) return false
      if (!q) return true
      return `${item.title} ${item.notes}`.toLowerCase().includes(q)
    })
  }, [search, statusFilter, tasks])

  const completedCount = tasks.filter((t) => t.status === "completada").length
  const completionPct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  return (
    <div className="space-y-6">
      <GlassPanel className="space-y-2 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium">
            Progreso general ({completedCount} de {tasks.length} completadas)
          </span>
          <span className="font-mono font-semibold">{completionPct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
          <div
            className="h-full rounded-full bg-brand-gradient transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </GlassPanel>

      <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.5fr)]">
        <GlassPanel className="h-fit p-5">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="font-semibold">Nueva tarea</h2>

            <div className="space-y-1.5">
              <Label htmlFor="task-title">Título</Label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Revisar diseño responsivo"
                className="h-10"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-notes">Detalle (opcional)</Label>
              <Input
                id="task-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contexto o pasos rápidos"
                className="h-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="task-priority">Prioridad</Label>
                <select
                  id="task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none"
                >
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Baja</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="task-date">Vencimiento</Label>
                <Input
                  id="task-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {projects.length > 0 && (
              <div className="space-y-1.5">
                <Label htmlFor="task-project">Proyecto asociado (opcional)</Label>
                <select
                  id="task-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none"
                >
                  <option value="">Sin proyecto</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Button type="submit" disabled={saving} className="w-full gap-1.5">
              <Plus className="size-4" />
              {saving ? "Guardando..." : "Agregar tarea"}
            </Button>
          </form>
        </GlassPanel>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "todas", label: "Todas" },
                  { id: "pendiente", label: "Pendientes" },
                  { id: "en_progreso", label: "En progreso" },
                  { id: "completada", label: "Completadas" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    statusFilter === tab.id
                      ? "border-emerald-500/45 bg-emerald-500/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar tarea..."
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <GlassPanel className="p-10 text-center">
              <p className="font-medium">No hay tareas que mostrar</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Crea una nueva tarea a la izquierda y haz clic en su icono para
                cambiar su estado.
              </p>
            </GlassPanel>
          ) : (
            <ul className="space-y-2.5">
              {filtered.map((task) => {
                const linkedProject = task.projectId
                  ? projectMap.get(task.projectId)
                  : undefined
                return (
                  <li key={task.id}>
                    <GlassPanel className="flex items-start gap-3 p-4">
                      <button
                        type="button"
                        onClick={() => void cycleStatus(task)}
                        aria-label={`Cambiar estado de ${task.title}`}
                        className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {task.status === "completada" ? (
                          <CheckCircle2 className="size-5 text-emerald-500" />
                        ) : task.status === "en_progreso" ? (
                          <Clock3 className="size-5 text-brand-cyan" />
                        ) : (
                          <Circle className="size-5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p
                          className={cn(
                            "text-sm font-medium",
                            task.status === "completada" &&
                              "text-muted-foreground line-through"
                          )}
                        >
                          {task.title}
                        </p>
                        {task.notes && (
                          <p className="text-xs text-muted-foreground">
                            {task.notes}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            className={cn(
                              "border text-[10px] capitalize",
                              PRIORITY_STYLE[task.priority]
                            )}
                          >
                            {task.priority}
                          </Badge>
                          <Badge variant="secondary" className="text-[10px]">
                            {task.status === "pendiente"
                              ? "Pendiente"
                              : task.status === "en_progreso"
                                ? "En progreso"
                                : "Completada"}
                          </Badge>
                          {linkedProject && (
                            <Badge variant="outline" className="gap-1 text-[10px]">
                              <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: linkedProject.color }}
                              />
                              {linkedProject.name}
                            </Badge>
                          )}
                          {task.dueDate && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Calendar className="size-3" />
                              {task.dueDate}
                            </span>
                          )}
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => void handleDelete(task.id)}
                        aria-label={`Eliminar ${task.title}`}
                      >
                        <Trash2 className="size-3.5 text-muted-foreground" />
                      </Button>
                    </GlassPanel>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
