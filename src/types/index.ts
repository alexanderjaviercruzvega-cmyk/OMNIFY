import type { LucideIcon } from "lucide-react"

/** Identificadores de las siete secciones principales de la plataforma. */
export type SectionId =
  | "ai-center"
  | "creative-studio"
  | "developer-hub"
  | "web-tools"
  | "workspace"
  | "learning"
  | "discover"

/** Estado de una herramienta. Solo pasa a "disponible" cuando funciona de verdad. */
export type ToolStatus = "disponible" | "proximamente"

/** Herramienta individual dentro de una sección. */
export interface Tool {
  id: string
  name: string
  description: string
  icon: LucideIcon
  section: SectionId
  /** Ruta de la herramienta cuando esté disponible. */
  href: string
  status: ToolStatus
  /** Si es true, requiere suscripción activa OMNIFY Pro o Equipos & Campus. */
  requiresPro?: boolean
}

/** Sección principal de la plataforma. */
export interface PlatformSection {
  id: SectionId
  name: string
  tagline: string
  description: string
  href: string
  icon: LucideIcon
  /** Clases de degradado Tailwind para el acento visual de la sección. */
  gradient: string
}

/** Datos serializables del usuario autenticado para componentes de interfaz. */
export interface AccountSummary {
  displayName: string
  email: string
  planLabel?: string
}
