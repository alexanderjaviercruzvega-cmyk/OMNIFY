"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Folder, FolderOpen, Plus, StickyNote, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createFolderAction, deleteFolderAction } from "@/lib/actions/workspace"
import { readUserLocalData, writeUserLocalData } from "@/lib/workspace/local-store"
import {
  WORKSPACE_COLORS,
  type StorageMode,
  type WorkspaceFile,
  type WorkspaceFolder,
  type WorkspaceNote,
} from "@/lib/workspace/types"
import { cn } from "@/lib/utils"

interface FoldersToolProps {
  userId: string
  storageMode: StorageMode
  initialFolders: WorkspaceFolder[]
  initialNotes: WorkspaceNote[]
  initialFiles: WorkspaceFile[]
}

export function FoldersTool({
  userId,
  storageMode,
  initialFolders,
  initialNotes,
  initialFiles,
}: FoldersToolProps) {
  const [folders, setFolders] = useState<WorkspaceFolder[]>(initialFolders)
  const [notes, setNotes] = useState<WorkspaceNote[]>(initialNotes)
  const [files, setFiles] = useState<WorkspaceFile[]>(initialFiles)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [color, setColor] = useState(WORKSPACE_COLORS[3])

  useEffect(() => {
    if (storageMode === "local") {
      setFolders(readUserLocalData<WorkspaceFolder[]>(userId, "folders", []))
      setNotes(readUserLocalData<WorkspaceNote[]>(userId, "notes", []))
      setFiles(readUserLocalData<WorkspaceFile[]>(userId, "files", []))
    }
  }, [storageMode, userId])

  function saveLocal(next: WorkspaceFolder[]) {
    setFolders(next)
    writeUserLocalData(userId, "folders", next)
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    if (!name.trim()) return

    if (storageMode === "local") {
      const created: WorkspaceFolder = {
        id: crypto.randomUUID(),
        name: name.trim(),
        description: description.trim(),
        color,
        createdAt: new Date().toISOString(),
      }
      saveLocal([created, ...folders])
      setName("")
      setDescription("")
      toast.success("Carpeta creada.")
      return
    }

    setSaving(true)
    const res = await createFolderAction({ name, description, color })
    setSaving(false)
    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo crear la carpeta.")
      return
    }
    setFolders((prev) => [res.data!, ...prev])
    setName("")
    setDescription("")
    toast.success("Carpeta guardada en tu cuenta.")
  }

  async function handleDelete(id: string) {
    const next = folders.filter((f) => f.id !== id)
    if (storageMode === "local") {
      saveLocal(next)
      toast.info("Carpeta eliminada.")
      return
    }
    setFolders(next)
    const res = await deleteFolderAction(id)
    if (!res.ok) toast.error(res.error ?? "No se pudo eliminar la carpeta.")
    else toast.info("Carpeta eliminada.")
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.5fr)]">
      <GlassPanel className="h-fit p-5">
        <form onSubmit={handleCreate} className="space-y-4">
          <h2 className="font-semibold">Nueva carpeta</h2>

          <div className="space-y-1.5">
            <Label htmlFor="folder-name">Nombre</Label>
            <Input
              id="folder-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Documentos 2026"
              className="h-10"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="folder-desc">Descripción (opcional)</Label>
            <Input
              id="folder-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qué guardarás aquí"
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Color</Label>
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
            {saving ? "Creando..." : "Crear carpeta"}
          </Button>
        </form>
      </GlassPanel>

      {folders.length === 0 ? (
        <GlassPanel className="flex flex-col items-center justify-center p-12 text-center">
          <Folder className="size-8 text-muted-foreground/60" />
          <p className="mt-3 font-medium">Aún no tienes carpetas</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Crea carpetas para agrupar tus archivos y notas por proyecto o tema.
          </p>
        </GlassPanel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {folders.map((folder) => {
            const noteCount = notes.filter((n) => n.folderId === folder.id).length
            const fileCount = files.filter((f) => f.folderId === folder.id).length
            return (
              <GlassPanel
                key={folder.id}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: folder.color }}
                      >
                        <Folder className="size-5" />
                      </span>
                      <div>
                        <h3 className="font-semibold leading-snug">
                          {folder.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {fileCount}{" "}
                          {fileCount === 1 ? "archivo" : "archivos"} · {noteCount}{" "}
                          {noteCount === 1 ? "nota" : "notas"}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => void handleDelete(folder.id)}
                      aria-label={`Eliminar carpeta ${folder.name}`}
                    >
                      <Trash2 className="size-3.5 text-muted-foreground" />
                    </Button>
                  </div>

                  {folder.description && (
                    <p className="text-sm text-muted-foreground">
                      {folder.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-foreground/10 pt-3">
                  <Link
                    href={`/workspace/files?folder=${folder.id}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "xs" }),
                      "gap-1"
                    )}
                  >
                    <FolderOpen className="size-3" />
                    Ver archivos
                  </Link>
                  <Link
                    href={`/workspace/notes?folder=${folder.id}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "xs" }),
                      "gap-1"
                    )}
                  >
                    <StickyNote className="size-3" />
                    Ver notas
                  </Link>
                </div>
              </GlassPanel>
            )
          })}
        </div>
      )}
    </div>
  )
}
