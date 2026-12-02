import {
  Compass,
  Crown,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Palette,
  Settings,
  Sparkles,
  SquareTerminal,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import type { PlatformSection, SectionId } from "@/types"

/** Las siete secciones principales de OMNIFY. */
export const sections: PlatformSection[] = [
  {
    id: "ai-center",
    name: "AI Center",
    tagline: "Inteligencia artificial",
    description:
      "Asistente inteligente, resúmenes de documentos, generación de ideas y análisis de información.",
    href: "/ai-center",
    icon: Sparkles,
    gradient: "from-violet-500 to-fuchsia-500",
  },
  {
    id: "creative-studio",
    name: "Creative Studio",
    tagline: "Diseño y creatividad",
    description:
      "Paletas de colores, banners, editor de imágenes, miniaturas y herramientas multimedia.",
    href: "/creative-studio",
    icon: Palette,
    gradient: "from-fuchsia-500 to-rose-500",
  },
  {
    id: "developer-hub",
    name: "Developer Hub",
    tagline: "Herramientas de desarrollo",
    description:
      "Editores de código, formateador, validador JSON y generador de fragmentos.",
    href: "/developer-hub",
    icon: SquareTerminal,
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    id: "web-tools",
    name: "Web Tools",
    tagline: "Utilidades cotidianas",
    description:
      "Calculadoras, conversores, QR, contraseñas, temporizadores y contador de palabras.",
    href: "/web-tools",
    icon: Wrench,
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    id: "workspace",
    name: "My Workspace",
    tagline: "Tu espacio de trabajo",
    description:
      "Proyectos, tareas, notas, calendario, archivos, carpetas, favoritos e historial.",
    href: "/workspace",
    icon: FolderKanban,
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    id: "learning",
    name: "Learning Hub",
    tagline: "Aprendizaje guiado",
    description:
      "Cursos, tutoriales, guías, ejercicios, cuestionarios y rutas de aprendizaje.",
    href: "/learning",
    icon: GraduationCap,
    gradient: "from-amber-500 to-orange-500",
  },
  {
    id: "discover",
    name: "Discover",
    tagline: "Explora y descubre",
    description:
      "Catálogo de aplicaciones, recursos digitales, plantillas, iconos y proyectos compartidos.",
    href: "/discover",
    icon: Compass,
    gradient: "from-pink-500 to-purple-500",
  },
]

/** Elemento de navegación del menú lateral. */
export interface NavItem {
  name: string
  href: string
  icon: LucideIcon
}

/** Navegación principal: panel + siete secciones + configuración. */
export const navItems: NavItem[] = [
  { name: "Panel", href: "/dashboard", icon: LayoutDashboard },
  ...sections.map((section) => ({
    name: section.name,
    href: section.href,
    icon: section.icon,
  })),
  { name: "Planes", href: "/pricing", icon: Crown },
  { name: "Configuración", href: "/settings", icon: Settings },
]

/** Devuelve una sección por su id. */
export function getSection(id: SectionId): PlatformSection {
  const section = sections.find((item) => item.id === id)
  if (!section) {
    throw new Error(`Sección desconocida: ${id}`)
  }
  return section
}
