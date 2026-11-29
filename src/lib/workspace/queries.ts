import { redirect } from "next/navigation"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import type {
  EventCategory,
  ProjectStatus,
  StorageMode,
  TaskPriority,
  TaskStatus,
  WorkspaceEvent,
  WorkspaceFile,
  WorkspaceFolder,
  WorkspaceNote,
  WorkspaceProject,
  WorkspaceTask,
} from "@/lib/workspace/types"

export function isMissingTableError(error: { code?: string; message?: string } | null) {
  if (!error) return false
  const msg = (error.message ?? "").toLowerCase()
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("could not find the table") ||
    msg.includes("does not exist")
  )
}

export async function requireWorkspaceUser() {
  if (!isSupabaseConfigured()) redirect("/login?setup=supabase")
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")
  return { userId: user.id, email: user.email ?? "" }
}

export async function fetchWorkspaceProjects(userId: string): Promise<{
  mode: StorageMode
  items: WorkspaceProject[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_projects")
    .select("id, name, description, status, progress, color, due_date, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    if (isMissingTableError(error)) return { mode: "local", items: [] }
    return { mode: "local", items: [] }
  }

  return {
    mode: "supabase",
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      description: (row.description as string) ?? "",
      status: (row.status as ProjectStatus) ?? "activo",
      progress: Number(row.progress ?? 0),
      color: (row.color as string) ?? "#8b5cf6",
      dueDate: (row.due_date as string | null) ?? null,
      createdAt: row.created_at as string,
    })),
  }
}

export async function fetchWorkspaceTasks(userId: string): Promise<{
  mode: StorageMode
  items: WorkspaceTask[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_tasks")
    .select("id, project_id, title, notes, status, priority, due_date, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    return { mode: "local", items: [] }
  }

  return {
    mode: "supabase",
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      projectId: (row.project_id as string | null) ?? null,
      title: row.title as string,
      notes: (row.notes as string) ?? "",
      status: (row.status as TaskStatus) ?? "pendiente",
      priority: (row.priority as TaskPriority) ?? "media",
      dueDate: (row.due_date as string | null) ?? null,
      createdAt: row.created_at as string,
    })),
  }
}

export async function fetchWorkspaceFolders(userId: string): Promise<{
  mode: StorageMode
  items: WorkspaceFolder[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_folders")
    .select("id, name, description, color, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    return { mode: "local", items: [] }
  }

  return {
    mode: "supabase",
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      description: (row.description as string) ?? "",
      color: (row.color as string) ?? "#8b5cf6",
      createdAt: row.created_at as string,
    })),
  }
}

export async function fetchWorkspaceNotes(userId: string): Promise<{
  mode: StorageMode
  items: WorkspaceNote[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_notes")
    .select("id, folder_id, title, content, tag, pinned, updated_at")
    .eq("user_id", userId)
    .order("pinned", { ascending: false })
    .order("updated_at", { ascending: false })

  if (error) {
    return { mode: "local", items: [] }
  }

  return {
    mode: "supabase",
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      folderId: (row.folder_id as string | null) ?? null,
      title: row.title as string,
      content: (row.content as string) ?? "",
      tag: (row.tag as string) ?? "",
      pinned: Boolean(row.pinned),
      updatedAt: row.updated_at as string,
    })),
  }
}

export async function fetchWorkspaceEvents(userId: string): Promise<{
  mode: StorageMode
  items: WorkspaceEvent[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_events")
    .select("id, title, description, event_date, event_time, category")
    .eq("user_id", userId)
    .order("event_date", { ascending: true })

  if (error) {
    return { mode: "local", items: [] }
  }

  return {
    mode: "supabase",
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      title: row.title as string,
      description: (row.description as string) ?? "",
      eventDate: row.event_date as string,
      eventTime: (row.event_time as string | null) ?? null,
      category: (row.category as EventCategory) ?? "trabajo",
    })),
  }
}

export async function fetchWorkspaceFiles(userId: string): Promise<{
  mode: StorageMode
  items: WorkspaceFile[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_files")
    .select("id, folder_id, name, mime_type, size_bytes, storage_path, note, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    return { mode: "local", items: [] }
  }

  return {
    mode: "supabase",
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      folderId: (row.folder_id as string | null) ?? null,
      name: row.name as string,
      mimeType: (row.mime_type as string) ?? "application/octet-stream",
      sizeBytes: Number(row.size_bytes ?? 0),
      storagePath: row.storage_path as string,
      note: (row.note as string) ?? "",
      createdAt: row.created_at as string,
    })),
  }
}

export async function fetchWorkspaceFavorites(userId: string): Promise<{
  mode: StorageMode
  toolIds: string[]
}> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("workspace_favorites")
    .select("tool_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    return { mode: "local", toolIds: [] }
  }

  return {
    mode: "supabase",
    toolIds: (data ?? []).map((row) => row.tool_id as string),
  }
}
