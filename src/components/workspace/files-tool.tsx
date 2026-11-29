"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Download, FileText, FolderOpen, Search, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  deleteFileAction,
  getFileDownloadUrlAction,
  uploadFileAction,
} from "@/lib/actions/workspace"
import {
  formatBytes,
  readUserLocalData,
  writeUserLocalData,
} from "@/lib/workspace/local-store"
import type {
  StorageMode,
  WorkspaceFile,
  WorkspaceFolder,
} from "@/lib/workspace/types"

interface FilesToolProps {
  userId: string
  storageMode: StorageMode
  initialFiles: WorkspaceFile[]
  initialFolders: WorkspaceFolder[]
  initialFolderFilter?: string
}

const MAX_LOCAL_BYTES = 1.5 * 1024 * 1024 // 1.5 MB para localStorage
const MAX_CLOUD_BYTES = 4 * 1024 * 1024 // 4 MB para Supabase Storage

export function FilesTool({
  userId,
  storageMode,
  initialFiles,
  initialFolders,
  initialFolderFilter = "",
}: FilesToolProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<WorkspaceFile[]>(initialFiles)
  const [folders, setFolders] = useState<WorkspaceFolder[]>(initialFolders)
  const [folderFilter, setFolderFilter] = useState(initialFolderFilter)
  const [search, setSearch] = useState("")

  const [uploadFolderId, setUploadFolderId] = useState(initialFolderFilter)
  const [note, setNote] = useState("")
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (storageMode === "local") {
      setFiles(readUserLocalData<WorkspaceFile[]>(userId, "files", []))
      setFolders(readUserLocalData<WorkspaceFolder[]>(userId, "folders", []))
    }
  }, [storageMode, userId])

  function saveLocal(next: WorkspaceFile[]) {
    const ok = writeUserLocalData(userId, "files", next)
    if (!ok) {
      toast.error(
        "El almacenamiento local del navegador está lleno. Ejecuta el SQL de Supabase para guardar archivos en la nube."
      )
      return false
    }
    setFiles(next)
    return true
  }

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (!selected) return

    const limit = storageMode === "supabase" ? MAX_CLOUD_BYTES : MAX_LOCAL_BYTES
    if (selected.size > limit) {
      toast.error(
        `El archivo supera el límite permitido (${formatBytes(limit)}).`
      )
      event.target.value = ""
      return
    }

    if (storageMode === "local") {
      setUploading(true)
      const reader = new FileReader()
      reader.onload = () => {
        const entry: WorkspaceFile = {
          id: crypto.randomUUID(),
          folderId: uploadFolderId || null,
          name: selected.name,
          mimeType: selected.type || "application/octet-stream",
          sizeBytes: selected.size,
          storagePath: `local/${selected.name}`,
          note: note.trim(),
          createdAt: new Date().toISOString(),
          localDataUrl: String(reader.result),
        }
        if (saveLocal([entry, ...files])) {
          setNote("")
          toast.success(`Archivo "${selected.name}" guardado localmente.`)
        }
        setUploading(false)
      }
      reader.readAsDataURL(selected)
      event.target.value = ""
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.set("file", selected)
    formData.set("folderId", uploadFolderId)
    formData.set("note", note)

    const res = await uploadFileAction(formData)
    setUploading(false)
    event.target.value = ""

    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo subir el archivo.")
      return
    }

    setFiles((prev) => [res.data!, ...prev])
    setNote("")
    toast.success(`Archivo "${selected.name}" subido a tu cuenta.`)
  }

  async function handleDownload(file: WorkspaceFile) {
    if (storageMode === "local") {
      if (!file.localDataUrl) {
        toast.error("No se encontró el contenido local del archivo.")
        return
      }
      const link = document.createElement("a")
      link.href = file.localDataUrl
      link.download = file.name
      link.click()
      return
    }

    const res = await getFileDownloadUrlAction(file.storagePath)
    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo generar el enlace de descarga.")
      return
    }
    window.open(res.data, "_blank", "noopener,noreferrer")
  }

  async function handleDelete(file: WorkspaceFile) {
    const next = files.filter((item) => item.id !== file.id)
    if (storageMode === "local") {
      saveLocal(next)
      toast.info("Archivo eliminado.")
      return
    }
    setFiles(next)
    const res = await deleteFileAction(file.id, file.storagePath)
    if (!res.ok) toast.error(res.error ?? "No se pudo eliminar el archivo.")
    else toast.info("Archivo eliminado.")
  }

  const folderMap = useMemo(
    () => new Map(folders.map((f) => [f.id, f])),
    [folders]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return files.filter((file) => {
      if (folderFilter && file.folderId !== folderFilter) return false
      if (!q) return true
      return `${file.name} ${file.note}`.toLowerCase().includes(q)
    })
  }, [files, folderFilter, search])

  const totalSize = files.reduce((sum, f) => sum + f.sizeBytes, 0)

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.5fr)]">
      <GlassPanel className="h-fit space-y-4 p-5">
        <div>
          <h2 className="font-semibold">Subir archivo</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Máximo {storageMode === "supabase" ? "4 MB" : "1.5 MB"} por archivo.
            Total actual: {formatBytes(totalSize)}.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="file-folder">Carpeta (opcional)</Label>
          <select
            id="file-folder"
            value={uploadFolderId}
            onChange={(e) => setUploadFolderId(e.target.value)}
            className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none"
          >
            <option value="">Sin carpeta</option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="file-note">Descripción (opcional)</Label>
          <Input
            id="file-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Contrato versión final"
            className="h-9"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleUpload}
          className="hidden"
        />
        <Button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full gap-1.5"
        >
          <Upload className="size-4" />
          {uploading ? "Subiendo..." : "Seleccionar y guardar archivo"}
        </Button>
      </GlassPanel>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {folders.length > 0 && (
              <select
                value={folderFilter}
                aria-label="Filtrar archivos por carpeta"
                onChange={(e) => setFolderFilter(e.target.value)}
                className="flex h-9 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
              >
                <option value="">Todas las carpetas</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar archivo..."
              className="h-9 pl-8 text-xs"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <GlassPanel className="flex flex-col items-center justify-center p-12 text-center">
            <FolderOpen className="size-8 text-muted-foreground/60" />
            <p className="mt-3 font-medium">Sin archivos en esta vista</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sube documentos, imágenes o archivos de trabajo desde el panel
              izquierdo.
            </p>
          </GlassPanel>
        ) : (
          <ul className="space-y-2.5">
            {filtered.map((file) => {
              const folder = file.folderId ? folderMap.get(file.folderId) : null
              return (
                <li key={file.id}>
                  <GlassPanel className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
                        <FileText className="size-5 text-emerald-500" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {file.name}
                        </p>
                        {file.note && (
                          <p className="truncate text-xs text-muted-foreground">
                            {file.note}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="font-mono">
                            {formatBytes(file.sizeBytes)}
                          </span>
                          {folder && (
                            <Badge variant="outline" className="gap-1 text-[10px]">
                              <span
                                className="size-2 rounded-full"
                                style={{ backgroundColor: folder.color }}
                              />
                              {folder.name}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => void handleDownload(file)}
                        className="gap-1"
                      >
                        <Download className="size-3.5" />
                        Descargar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => void handleDelete(file)}
                        aria-label={`Eliminar ${file.name}`}
                      >
                        <Trash2 className="size-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                  </GlassPanel>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
