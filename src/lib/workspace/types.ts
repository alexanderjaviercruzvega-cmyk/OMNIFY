export type StorageMode = "supabase" | "local"

export type ProjectStatus = "activo" | "en_pausa" | "completado"
export type TaskStatus = "pendiente" | "en_progreso" | "completada"
export type TaskPriority = "baja" | "media" | "alta"
export type EventCategory = "trabajo" | "personal" | "entrega" | "recordatorio"

export interface WorkspaceProject {
  id: string
  name: string
  description: string
  status: ProjectStatus
  progress: number
  color: string
  dueDate: string | null
  createdAt: string
}

export interface WorkspaceTask {
  id: string
  projectId: string | null
  title: string
  notes: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  createdAt: string
}

export interface WorkspaceNote {
  id: string
  folderId: string | null
  title: string
  content: string
  tag: string
  pinned: boolean
  updatedAt: string
}

export interface WorkspaceEvent {
  id: string
  title: string
  description: string
  eventDate: string
  eventTime: string | null
  category: EventCategory
}

export interface WorkspaceFolder {
  id: string
  name: string
  description: string
  color: string
  createdAt: string
}

export interface WorkspaceFile {
  id: string
  folderId: string | null
  name: string
  mimeType: string
  sizeBytes: number
  storagePath: string
  note: string
  createdAt: string
  /** Solo presente cuando se guarda localmente sin bucket de Supabase. */
  localDataUrl?: string
}

export interface WorkspaceActionResult<T = undefined> {
  ok: boolean
  error?: string
  data?: T
}

export const WORKSPACE_COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#22d3ee",
  "#10b981",
  "#f59e0b",
  "#ec4899",
]
