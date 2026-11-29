"use client"

import { useEffect, useMemo, useState } from "react"
import { Copy, Pin, Plus, Save, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  createNoteAction,
  deleteNoteAction,
  updateNoteAction,
} from "@/lib/actions/workspace"
import { readUserLocalData, writeUserLocalData } from "@/lib/workspace/local-store"
import type {
  StorageMode,
  WorkspaceFolder,
  WorkspaceNote,
} from "@/lib/workspace/types"
import { cn } from "@/lib/utils"

interface NotesToolProps {
  userId: string
  storageMode: StorageMode
  initialNotes: WorkspaceNote[]
  initialFolders: WorkspaceFolder[]
  initialFolderFilter?: string
}

export function NotesTool({
  userId,
  storageMode,
  initialNotes,
  initialFolders,
  initialFolderFilter = "",
}: NotesToolProps) {
  const [notes, setNotes] = useState<WorkspaceNote[]>(initialNotes)
  const [folders, setFolders] = useState<WorkspaceFolder[]>(initialFolders)
  const [search, setSearch] = useState("")
  const [folderFilter, setFolderFilter] = useState(initialFolderFilter)
  const [selectedId, setSelectedId] = useState<string | null>(
    initialNotes[0]?.id ?? null
  )
  const [saving, setSaving] = useState(false)

  const activeNote = notes.find((n) => n.id === selectedId) ?? null

  const [draftTitle, setDraftTitle] = useState(activeNote?.title ?? "")
  const [draftContent, setDraftContent] = useState(activeNote?.content ?? "")
  const [draftTag, setDraftTag] = useState(activeNote?.tag ?? "")
  const [draftFolderId, setDraftFolderId] = useState(activeNote?.folderId ?? "")

  useEffect(() => {
    if (storageMode === "local") {
      const localNotes = readUserLocalData<WorkspaceNote[]>(userId, "notes", [])
      const localFolders = readUserLocalData<WorkspaceFolder[]>(
        userId,
        "folders",
        []
      )
      setNotes(localNotes)
      setFolders(localFolders)
      if (localNotes[0]) {
        setSelectedId(localNotes[0].id)
        setDraftTitle(localNotes[0].title)
        setDraftContent(localNotes[0].content)
        setDraftTag(localNotes[0].tag)
        setDraftFolderId(localNotes[0].folderId ?? "")
      }
    }
  }, [storageMode, userId])

  function selectNote(note: WorkspaceNote) {
    setSelectedId(note.id)
    setDraftTitle(note.title)
    setDraftContent(note.content)
    setDraftTag(note.tag)
    setDraftFolderId(note.folderId ?? "")
  }

  function startNewDraft() {
    setSelectedId(null)
    setDraftTitle("")
    setDraftContent("")
    setDraftTag("")
    setDraftFolderId(folderFilter)
  }

  function saveLocal(next: WorkspaceNote[]) {
    const sorted = [...next].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return b.updatedAt.localeCompare(a.updatedAt)
    })
    setNotes(sorted)
    writeUserLocalData(userId, "notes", sorted)
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (!draftTitle.trim() && !draftContent.trim()) {
      toast.info("Escribe un título o contenido antes de guardar.")
      return
    }

    if (!activeNote) {
      if (storageMode === "local") {
        const created: WorkspaceNote = {
          id: crypto.randomUUID(),
          folderId: draftFolderId || null,
          title: draftTitle.trim() || "Nota sin título",
          content: draftContent,
          tag: draftTag.trim(),
          pinned: false,
          updatedAt: new Date().toISOString(),
        }
        saveLocal([created, ...notes])
        selectNote(created)
        toast.success("Nota creada.")
        return
      }

      setSaving(true)
      const res = await createNoteAction({
        title: draftTitle,
        content: draftContent,
        tag: draftTag,
        folderId: draftFolderId || null,
      })
      setSaving(false)
      if (!res.ok || !res.data) {
        toast.error(res.error ?? "No se pudo crear la nota.")
        return
      }
      setNotes((prev) => [res.data!, ...prev])
      selectNote(res.data)
      toast.success("Nota guardada en tu cuenta.")
      return
    }

    if (storageMode === "local") {
      const updated: WorkspaceNote = {
        ...activeNote,
        title: draftTitle.trim() || "Nota sin título",
        content: draftContent,
        tag: draftTag.trim(),
        folderId: draftFolderId || null,
        updatedAt: new Date().toISOString(),
      }
      saveLocal(notes.map((n) => (n.id === updated.id ? updated : n)))
      toast.success("Cambios guardados.")
      return
    }

    setSaving(true)
    const res = await updateNoteAction(activeNote.id, {
      title: draftTitle,
      content: draftContent,
      tag: draftTag,
      folderId: draftFolderId || null,
    })
    setSaving(false)
    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo actualizar la nota.")
      return
    }
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? res.data! : n))
    )
    toast.success("Cambios guardados en Supabase.")
  }

  async function togglePin(note: WorkspaceNote) {
    const nextPinned = !note.pinned
    if (storageMode === "local") {
      saveLocal(
        notes.map((n) =>
          n.id === note.id ? { ...n, pinned: nextPinned } : n
        )
      )
      return
    }

    const res = await updateNoteAction(note.id, { pinned: nextPinned })
    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo fijar la nota.")
      return
    }
    setNotes((prev) =>
      [...prev.map((n) => (n.id === note.id ? res.data! : n))].sort((a, b) =>
        a.pinned === b.pinned
          ? b.updatedAt.localeCompare(a.updatedAt)
          : a.pinned
            ? -1
            : 1
      )
    )
  }

  async function handleDelete(id: string) {
    const remaining = notes.filter((n) => n.id !== id)
    if (storageMode === "local") {
      saveLocal(remaining)
    } else {
      setNotes(remaining)
      const res = await deleteNoteAction(id)
      if (!res.ok) {
        toast.error(res.error ?? "No se pudo eliminar la nota.")
        return
      }
    }

    if (selectedId === id) {
      if (remaining[0]) selectNote(remaining[0])
      else startNewDraft()
    }
    toast.info("Nota eliminada.")
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return notes.filter((note) => {
      if (folderFilter && note.folderId !== folderFilter) return false
      if (!q) return true
      return `${note.title} ${note.content} ${note.tag}`
        .toLowerCase()
        .includes(q)
    })
  }, [folderFilter, notes, search])

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.55fr)]">
      <GlassPanel className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar notas..."
              className="h-9 pl-8 text-xs"
            />
          </div>
          <Button
            type="button"
            size="sm"
            onClick={startNewDraft}
            className="gap-1"
          >
            <Plus className="size-4" />
            Nueva
          </Button>
        </div>

        {folders.length > 0 && (
          <select
            value={folderFilter}
            aria-label="Filtrar notas por carpeta"
            onChange={(e) => setFolderFilter(e.target.value)}
            className="flex h-8 w-full rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="">Todas las carpetas</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        )}

        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-foreground/10 p-6 text-center text-xs text-muted-foreground">
            Sin notas todavía. Escribe tu primera nota en el editor.
          </p>
        ) : (
          <ul className="max-h-[28rem] space-y-1.5 overflow-y-auto pr-1 scrollbar-slim">
            {filtered.map((note) => (
              <li key={note.id}>
                <button
                  type="button"
                  onClick={() => selectNote(note)}
                  className={cn(
                    "flex w-full flex-col gap-1 rounded-lg border p-3 text-left transition-colors",
                    selectedId === note.id
                      ? "border-emerald-500/45 bg-emerald-500/10"
                      : "border-transparent hover:border-foreground/10 hover:bg-foreground/[0.03]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {note.title}
                    </span>
                    {note.pinned && (
                      <Pin className="size-3.5 shrink-0 text-emerald-500" />
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {note.content || "Sin contenido"}
                  </p>
                  {note.tag && (
                    <Badge variant="secondary" className="mt-0.5 w-fit text-[10px]">
                      #{note.tag}
                    </Badge>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>

      <GlassPanel className="p-5 sm:p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">
              {activeNote ? "Editar nota" : "Nueva nota"}
            </h2>
            <div className="flex items-center gap-1.5">
              {activeNote && (
                <>
                  <Button
                    type="button"
                    variant={activeNote.pinned ? "secondary" : "ghost"}
                    size="xs"
                    onClick={() => void togglePin(activeNote)}
                    className="gap-1"
                  >
                    <Pin className="size-3.5" />
                    {activeNote.pinned ? "Fijada" : "Fijar"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => void handleDelete(activeNote.id)}
                    className="gap-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    Eliminar
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={!draftContent}
                onClick={async () => {
                  await navigator.clipboard.writeText(draftContent)
                  toast.success("Contenido copiado.")
                }}
                className="gap-1"
              >
                <Copy className="size-3.5" />
                Copiar
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_180px]">
            <div className="space-y-1">
              <Label htmlFor="note-title" className="text-xs">
                Título
              </Label>
              <Input
                id="note-title"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Título de la nota"
                className="h-9"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="note-tag" className="text-xs">
                Etiqueta
              </Label>
              <Input
                id="note-tag"
                value={draftTag}
                onChange={(e) => setDraftTag(e.target.value)}
                placeholder="ej. ideas"
                className="h-9"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="note-folder" className="text-xs">
                Carpeta
              </Label>
              <select
                id="note-folder"
                value={draftFolderId}
                onChange={(e) => setDraftFolderId(e.target.value)}
                className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
              >
                <option value="">Sin carpeta</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="note-content" className="text-xs">
              Contenido
            </Label>
            <Textarea
              id="note-content"
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              placeholder="Escribe tus apuntes, minutas o ideas aquí..."
              className="min-h-72 text-sm leading-relaxed"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving} className="gap-1.5">
              <Save className="size-4" />
              {saving ? "Guardando..." : "Guardar nota"}
            </Button>
          </div>
        </form>
      </GlassPanel>
    </div>
  )
}
