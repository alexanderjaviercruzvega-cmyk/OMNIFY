"use client"

import { useEffect, useMemo, useState } from "react"
import { Calendar, FolderKanban, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
} from "@/lib/actions/workspace"
import { readUserLocalData, writeUserLocalData } from "@/lib/workspace/local-store"
import {
  WORKSPACE_COLORS,
  type ProjectStatus,
  type StorageMode,
  type WorkspaceProject,
} from "@/lib/workspace/types"
import { cn } from "@/lib/utils"

interface ProjectsToolProps {
  userId: string
  storageMode: StorageMode
  initialProjects: WorkspaceProject[]
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  activo: "Activo",
  en_pausa: "En pausa",
  completado: "Completado",
}

export function ProjectsTool({
  userId,
  storageMode,
  initialProjects,
}: ProjectsToolProps) {
  const [projects, setProjects] = useState<WorkspaceProject[]>(initialProjects)
  const [filter, setFilter] = useState<ProjectStatus | "todos">("todos")
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<ProjectStatus>("activo")
  const [progress, setProgress] = useState(20)
  const [color, setColor] = useState(WORKSPACE_COLORS[0])
  const [dueDate, setDueDate] = useState("")

  useEffect(() => {
    if (storageMode === "local") {
      setProjects(readUserLocalData<WorkspaceProject[]>(userId, "projects", []))
    }
  }, [storageMode, userId])

  function saveLocal(next: WorkspaceProject[]) {
    setProjects(next)
    writeUserLocalData(userId, "projects", next)
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) return

    if (storageMode === "local") {
      const created: WorkspaceProject = {
        id: crypto.randomUUID(),
        name: name.trim(),
        description: description.trim(),
        status,
        progress,
        color,
        dueDate: dueDate || null,
        createdAt: new Date().toISOString(),
      }
      saveLocal([created, ...projects])
      setName("")
      setDescription("")
      setDueDate("")
      setProgress(20)
      toast.success("Proyecto creado.")
      return
    }

    setSaving(true)
    const res = await createProjectAction({
      name,
      description,
      status,
      progress,
      color,
      dueDate: dueDate || null,
    })
    setSaving(false)

    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo crear el proyecto.")
      return
    }

    setProjects((prev) => [res.data!, ...prev])
    setName("")
    setDescription("")
    setDueDate("")
    setProgress(20)
    toast.success("Proyecto guardado en tu cuenta.")
  }

  async function handleUpdate(
    id: string,
    patch: Partial<Pick<WorkspaceProject, "status" | "progress">>
  ) {
    const next = projects.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    )
    if (storageMode === "local") {
      saveLocal(next)
      return
    }

    setProjects(next)
    const res = await updateProjectAction(id, patch)
    if (!res.ok) {
      toast.error(res.error ?? "No se pudo actualizar el proyecto.")
    }
  }

  async function handleDelete(id: string) {
    const next = projects.filter((item) => item.id !== id)
    if (storageMode === "local") {
      saveLocal(next)
      toast.info("Proyecto eliminado.")
      return
    }

    setProjects(next)
    const res = await deleteProjectAction(id)
    if (!res.ok) {
      toast.error(res.error ?? "No se pudo eliminar el proyecto.")
    } else {
      toast.info("Proyecto eliminado.")
    }
  }

  const filtered = useMemo(
    () =>
      filter === "todos"
        ? projects
        : projects.filter((item) => item.status === filter),
    [filter, projects]
  )

  const avgProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce((acc, p) => acc + p.progress, 0) / projects.length
        )
      : 0

  return (
    <div className="space-y-6">
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <GlassPanel className="p-4">
          <p className="text-xs text-muted-foreground uppercase">Total</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
            {projects.length}
          </p>
        </GlassPanel>
        <GlassPanel className="p-4">
          <p className="text-xs text-muted-foreground uppercase">Activos</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-500">
            {projects.filter((p) => p.status === "activo").length}
          </p>
        </GlassPanel>
        <GlassPanel className="p-4">
          <p className="text-xs text-muted-foreground uppercase">Completados</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-brand-cyan">
            {projects.filter((p) => p.status === "completado").length}
          </p>
        </GlassPanel>
        <GlassPanel className="p-4">
          <p className="text-xs text-muted-foreground uppercase">Avance medio</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
            {avgProgress}%
          </p>
        </GlassPanel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.5fr)]">
        <GlassPanel className="h-fit p-5">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="font-semibold">Nuevo proyecto</h2>

            <div className="space-y-1.5">
              <Label htmlFor="proj-name">Nombre</Label>
              <Input
                id="proj-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Rediseño Web 2026"
                className="h-10"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-desc">Descripción</Label>
              <Textarea
                id="proj-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Objetivos, alcance o notas clave..."
                className="min-h-20 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="proj-status">Estado</Label>
                <select
                  id="proj-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none"
                >
                  <option value="activo">Activo</option>
                  <option value="en_pausa">En pausa</option>
                  <option value="completado">Completado</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-date">Fecha objetivo</Label>
                <Input
                  id="proj-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <Label htmlFor="proj-progress">Progreso inicial</Label>
                <span className="font-mono text-muted-foreground">
                  {progress}%
                </span>
              </div>
              <input
                id="proj-progress"
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full accent-brand-violet"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Color identificador</Label>
              <div className="flex gap-2">
                {WORKSPACE_COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setColor(swatch)}
                    aria-label={`Color ${swatch}`}
                    className={cn(
                      "size-7 rounded-full transition-transform",
                      color === swatch &&
                        "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background"
                    )}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </div>

            <Button type="submit" disabled={saving} className="w-full gap-1.5">
              <Plus className="size-4" />
              {saving ? "Guardando..." : "Crear proyecto"}
            </Button>
          </form>
        </GlassPanel>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(["todos", "activo", "en_pausa", "completado"] as const).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    filter === item
                      ? "border-emerald-500/45 bg-emerald-500/15 text-foreground"
                      : "border-foreground/10 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item === "todos" ? "Todos" : STATUS_LABELS[item]}
                </button>
              )
            )}
          </div>

          {filtered.length === 0 ? (
            <GlassPanel className="flex flex-col items-center justify-center p-12 text-center">
              <FolderKanban className="size-8 text-muted-foreground/60" />
              <p className="mt-3 font-medium">Sin proyectos en esta vista</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Crea tu primer proyecto a la izquierda para organizar objetivos y
                progreso.
              </p>
            </GlassPanel>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((project) => (
                <GlassPanel
                  key={project.id}
                  className="flex flex-col justify-between gap-4 p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="size-3 shrink-0 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        <h3 className="font-semibold leading-snug">
                          {project.name}
                        </h3>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => void handleDelete(project.id)}
                        aria-label={`Eliminar ${project.name}`}
                      >
                        <Trash2 className="size-3.5 text-muted-foreground" />
                      </Button>
                    </div>

                    {project.description && (
                      <p className="text-sm text-muted-foreground">
                        {project.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={project.status}
                        aria-label={`Estado de ${project.name}`}
                        onChange={(e) => {
                          const nextStatus = e.target.value as ProjectStatus
                          void handleUpdate(project.id, {
                            status: nextStatus,
                            progress:
                              nextStatus === "completado"
                                ? 100
                                : project.progress,
                          })
                        }}
                        className="h-7 rounded-md border border-foreground/15 bg-background px-2 text-xs outline-none"
                      >
                        <option value="activo">Activo</option>
                        <option value="en_pausa">En pausa</option>
                        <option value="completado">Completado</option>
                      </select>

                      {project.dueDate && (
                        <Badge variant="secondary" className="gap-1 text-[11px]">
                          <Calendar className="size-3" />
                          {project.dueDate}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-foreground/10 pt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Avance</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {project.progress}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      aria-label={`Avance de ${project.name}`}
                      value={project.progress}
                      onChange={(e) => {
                        const val = Number(e.target.value)
                        void handleUpdate(project.id, {
                          progress: val,
                          status: val === 100 ? "completado" : project.status,
                        })
                      }}
                      className="w-full accent-brand-violet"
                    />
                  </div>
                </GlassPanel>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
