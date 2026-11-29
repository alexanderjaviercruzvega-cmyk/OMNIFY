"use server"

import { randomUUID } from "node:crypto"
import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import type {
  EventCategory,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
  WorkspaceActionResult,
  WorkspaceEvent,
  WorkspaceFile,
  WorkspaceFolder,
  WorkspaceNote,
  WorkspaceProject,
  WorkspaceTask,
} from "@/lib/workspace/types"

async function getAuthedSupabase() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  return { supabase, userId: user.id }
}

/* =========================== PROYECTOS =========================== */

export async function createProjectAction(input: {
  name: string
  description: string
  status: ProjectStatus
  progress: number
  color: string
  dueDate: string | null
}): Promise<WorkspaceActionResult<WorkspaceProject>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const name = input.name.trim()
  if (!name) return { ok: false, error: "Escribe un nombre para el proyecto." }

  const { data, error } = await auth.supabase
    .from("workspace_projects")
    .insert({
      user_id: auth.userId,
      name,
      description: input.description.trim(),
      status: input.status,
      progress: Math.max(0, Math.min(100, Math.round(input.progress))),
      color: input.color || "#8b5cf6",
      due_date: input.dueDate || null,
    })
    .select("id, name, description, status, progress, color, due_date, created_at")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo crear el proyecto." }
  }

  revalidatePath("/workspace/projects")
  return {
    ok: true,
    data: {
      id: data.id as string,
      name: data.name as string,
      description: (data.description as string) ?? "",
      status: data.status as ProjectStatus,
      progress: Number(data.progress ?? 0),
      color: (data.color as string) ?? "#8b5cf6",
      dueDate: (data.due_date as string | null) ?? null,
      createdAt: data.created_at as string,
    },
  }
}

export async function updateProjectAction(
  id: string,
  patch: Partial<Pick<WorkspaceProject, "status" | "progress" | "name" | "description">>
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_projects")
    .update({
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.progress !== undefined
        ? { progress: Math.max(0, Math.min(100, Math.round(patch.progress))) }
        : {}),
      ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
      ...(patch.description !== undefined
        ? { description: patch.description.trim() }
        : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/projects")
  return { ok: true }
}

export async function deleteProjectAction(
  id: string
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_projects")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/projects")
  return { ok: true }
}

/* =========================== TAREAS =========================== */

export async function createTaskAction(input: {
  title: string
  notes: string
  priority: TaskPriority
  dueDate: string | null
  projectId: string | null
}): Promise<WorkspaceActionResult<WorkspaceTask>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const title = input.title.trim()
  if (!title) return { ok: false, error: "Escribe el título de la tarea." }

  const { data, error } = await auth.supabase
    .from("workspace_tasks")
    .insert({
      user_id: auth.userId,
      project_id: input.projectId || null,
      title,
      notes: input.notes.trim(),
      priority: input.priority,
      status: "pendiente",
      due_date: input.dueDate || null,
    })
    .select("id, project_id, title, notes, status, priority, due_date, created_at")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo crear la tarea." }
  }

  revalidatePath("/workspace/tasks")
  return {
    ok: true,
    data: {
      id: data.id as string,
      projectId: (data.project_id as string | null) ?? null,
      title: data.title as string,
      notes: (data.notes as string) ?? "",
      status: data.status as TaskStatus,
      priority: data.priority as TaskPriority,
      dueDate: (data.due_date as string | null) ?? null,
      createdAt: data.created_at as string,
    },
  }
}

export async function updateTaskAction(
  id: string,
  patch: Partial<Pick<WorkspaceTask, "status" | "priority">>
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_tasks")
    .update(patch)
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/tasks")
  return { ok: true }
}

export async function deleteTaskAction(
  id: string
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/tasks")
  return { ok: true }
}

/* =========================== CARPETAS =========================== */

export async function createFolderAction(input: {
  name: string
  description: string
  color: string
}): Promise<WorkspaceActionResult<WorkspaceFolder>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const name = input.name.trim()
  if (!name) return { ok: false, error: "Escribe un nombre para la carpeta." }

  const { data, error } = await auth.supabase
    .from("workspace_folders")
    .insert({
      user_id: auth.userId,
      name,
      description: input.description.trim(),
      color: input.color || "#8b5cf6",
    })
    .select("id, name, description, color, created_at")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo crear la carpeta." }
  }

  revalidatePath("/workspace/folders")
  return {
    ok: true,
    data: {
      id: data.id as string,
      name: data.name as string,
      description: (data.description as string) ?? "",
      color: (data.color as string) ?? "#8b5cf6",
      createdAt: data.created_at as string,
    },
  }
}

export async function deleteFolderAction(
  id: string
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_folders")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/folders")
  return { ok: true }
}

/* =========================== NOTAS =========================== */

export async function createNoteAction(input: {
  title: string
  content: string
  tag: string
  folderId: string | null
}): Promise<WorkspaceActionResult<WorkspaceNote>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const title = input.title.trim() || "Nota sin título"
  const { data, error } = await auth.supabase
    .from("workspace_notes")
    .insert({
      user_id: auth.userId,
      folder_id: input.folderId || null,
      title,
      content: input.content,
      tag: input.tag.trim(),
      pinned: false,
    })
    .select("id, folder_id, title, content, tag, pinned, updated_at")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo guardar la nota." }
  }

  revalidatePath("/workspace/notes")
  return {
    ok: true,
    data: {
      id: data.id as string,
      folderId: (data.folder_id as string | null) ?? null,
      title: data.title as string,
      content: (data.content as string) ?? "",
      tag: (data.tag as string) ?? "",
      pinned: Boolean(data.pinned),
      updatedAt: data.updated_at as string,
    },
  }
}

export async function updateNoteAction(
  id: string,
  patch: Partial<Pick<WorkspaceNote, "title" | "content" | "tag" | "pinned" | "folderId">>
): Promise<WorkspaceActionResult<WorkspaceNote>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { data, error } = await auth.supabase
    .from("workspace_notes")
    .update({
      ...(patch.title !== undefined
        ? { title: patch.title.trim() || "Nota sin título" }
        : {}),
      ...(patch.content !== undefined ? { content: patch.content } : {}),
      ...(patch.tag !== undefined ? { tag: patch.tag.trim() } : {}),
      ...(patch.pinned !== undefined ? { pinned: patch.pinned } : {}),
      ...(patch.folderId !== undefined ? { folder_id: patch.folderId } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", auth.userId)
    .select("id, folder_id, title, content, tag, pinned, updated_at")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo actualizar la nota." }
  }

  revalidatePath("/workspace/notes")
  return {
    ok: true,
    data: {
      id: data.id as string,
      folderId: (data.folder_id as string | null) ?? null,
      title: data.title as string,
      content: (data.content as string) ?? "",
      tag: (data.tag as string) ?? "",
      pinned: Boolean(data.pinned),
      updatedAt: data.updated_at as string,
    },
  }
}

export async function deleteNoteAction(
  id: string
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_notes")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/notes")
  return { ok: true }
}

/* =========================== CALENDARIO =========================== */

export async function createEventAction(input: {
  title: string
  description: string
  eventDate: string
  eventTime: string | null
  category: EventCategory
}): Promise<WorkspaceActionResult<WorkspaceEvent>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const title = input.title.trim()
  if (!title || !input.eventDate) {
    return { ok: false, error: "Completa el título y la fecha del evento." }
  }

  const { data, error } = await auth.supabase
    .from("workspace_events")
    .insert({
      user_id: auth.userId,
      title,
      description: input.description.trim(),
      event_date: input.eventDate,
      event_time: input.eventTime || null,
      category: input.category,
    })
    .select("id, title, description, event_date, event_time, category")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "No se pudo crear el evento." }
  }

  revalidatePath("/workspace/calendar")
  return {
    ok: true,
    data: {
      id: data.id as string,
      title: data.title as string,
      description: (data.description as string) ?? "",
      eventDate: data.event_date as string,
      eventTime: (data.event_time as string | null) ?? null,
      category: data.category as EventCategory,
    },
  }
}

export async function deleteEventAction(
  id: string
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const { error } = await auth.supabase
    .from("workspace_events")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/calendar")
  return { ok: true }
}

/* =========================== ARCHIVOS =========================== */

const MAX_CLOUD_FILE_BYTES = 4 * 1024 * 1024 // 4 MB

export async function uploadFileAction(
  formData: FormData
): Promise<WorkspaceActionResult<WorkspaceFile>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  const file = formData.get("file")
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Selecciona un archivo válido." }
  }
  if (file.size > MAX_CLOUD_FILE_BYTES) {
    return { ok: false, error: "El archivo supera el límite de 4 MB." }
  }

  const folderIdRaw = formData.get("folderId")
  const folderId =
    typeof folderIdRaw === "string" && folderIdRaw.trim()
      ? folderIdRaw.trim()
      : null
  const noteRaw = formData.get("note")
  const note = typeof noteRaw === "string" ? noteRaw.trim() : ""

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
  const storagePath = `${auth.userId}/${randomUUID()}-${safeName}`

  const arrayBuffer = await file.arrayBuffer()
  const { error: uploadError } = await auth.supabase.storage
    .from("workspace-files")
    .upload(storagePath, arrayBuffer, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    })

  if (uploadError) {
    return {
      ok: false,
      error: `Error al subir al almacenamiento: ${uploadError.message}`,
    }
  }

  const { data, error } = await auth.supabase
    .from("workspace_files")
    .insert({
      user_id: auth.userId,
      folder_id: folderId,
      name: file.name,
      mime_type: file.type || "application/octet-stream",
      size_bytes: file.size,
      storage_path: storagePath,
      note,
    })
    .select("id, folder_id, name, mime_type, size_bytes, storage_path, note, created_at")
    .single()

  if (error || !data) {
    await auth.supabase.storage.from("workspace-files").remove([storagePath])
    return { ok: false, error: error?.message ?? "No se pudo registrar el archivo." }
  }

  revalidatePath("/workspace/files")
  return {
    ok: true,
    data: {
      id: data.id as string,
      folderId: (data.folder_id as string | null) ?? null,
      name: data.name as string,
      mimeType: (data.mime_type as string) ?? "application/octet-stream",
      sizeBytes: Number(data.size_bytes ?? 0),
      storagePath: data.storage_path as string,
      note: (data.note as string) ?? "",
      createdAt: data.created_at as string,
    },
  }
}

export async function getFileDownloadUrlAction(
  storagePath: string
): Promise<WorkspaceActionResult<string>> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  if (!storagePath.startsWith(`${auth.userId}/`)) {
    return { ok: false, error: "Sin permisos para este archivo." }
  }

  const { data, error } = await auth.supabase.storage
    .from("workspace-files")
    .createSignedUrl(storagePath, 60)

  if (error || !data?.signedUrl) {
    return { ok: false, error: error?.message ?? "No se pudo generar el enlace." }
  }

  return { ok: true, data: data.signedUrl }
}

export async function deleteFileAction(
  id: string,
  storagePath: string
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  if (storagePath.startsWith(`${auth.userId}/`)) {
    await auth.supabase.storage.from("workspace-files").remove([storagePath])
  }

  const { error } = await auth.supabase
    .from("workspace_files")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workspace/files")
  return { ok: true }
}

/* =========================== FAVORITOS =========================== */

export async function toggleFavoriteToolAction(
  toolId: string,
  shouldFavorite: boolean
): Promise<WorkspaceActionResult> {
  const auth = await getAuthedSupabase()
  if (!auth) return { ok: false, error: "Sesión no válida." }

  if (shouldFavorite) {
    const { error } = await auth.supabase
      .from("workspace_favorites")
      .upsert(
        { user_id: auth.userId, tool_id: toolId },
        { onConflict: "user_id,tool_id" }
      )
    if (error) return { ok: false, error: error.message }
  } else {
    const { error } = await auth.supabase
      .from("workspace_favorites")
      .delete()
      .eq("user_id", auth.userId)
      .eq("tool_id", toolId)
    if (error) return { ok: false, error: error.message }
  }

  revalidatePath("/workspace/favorites")
  return { ok: true }
}
