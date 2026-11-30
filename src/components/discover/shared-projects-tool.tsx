"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ExternalLink,
  Heart,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface SharedProjectItem {
  id: string
  title: string
  author: string
  category: "Web App" | "Diseño UI" | "Productividad" | "Dev Tools" | "IA"
  description: string
  tags: string[]
  likes: number
  createdAt: string
  url?: string
  isUserCreated?: boolean
}

const CATEGORIES: Array<"Todas" | SharedProjectItem["category"]> = [
  "Todas",
  "Web App",
  "Diseño UI",
  "Productividad",
  "Dev Tools",
  "IA",
]

const DEMO_PROJECTS: SharedProjectItem[] = [
  {
    id: "sp-1",
    title: "Dashboard financiero minimalista en modo oscuro",
    author: "Camila Ortiz",
    category: "Diseño UI",
    description:
      "Sistema de tarjetas glassmorphism con tokens CSS accesibles, contraste WCAG AA y exportación lista para Tailwind v4.",
    tags: ["Tailwind CSS", "UI Kit", "Dark Mode"],
    likes: 42,
    createdAt: "2026-10-18",
  },
  {
    id: "sp-2",
    title: "Generador de documentación OpenAPI interactiva",
    author: "Mateo Rivera",
    category: "Dev Tools",
    description:
      "Valida esquemas JSON de endpoints REST, detecta campos sin tipar y genera interfaces TypeScript limpias al instante.",
    tags: ["TypeScript", "JSON", "REST API"],
    likes: 37,
    createdAt: "2026-10-22",
  },
  {
    id: "sp-3",
    title: "Planificador semanal con bloques Pomodoro",
    author: "Sofía Méndez",
    category: "Productividad",
    description:
      "Plantilla enfocada en estudiantes y desarrolladores freelance para dividir objetivos en sprints de 25 minutos.",
    tags: ["Pomodoro", "Focus", "Workspace"],
    likes: 29,
    createdAt: "2026-10-25",
  },
  {
    id: "sp-4",
    title: "Biblioteca de prompts para resúmenes técnicos",
    author: "Diego Vargas",
    category: "IA",
    description:
      "Colección de plantillas estructuradas para sintetizar RFCs, bitácoras de errores y minutas de reuniones con IA.",
    tags: ["Prompts", "Resumen", "Documentación"],
    likes: 51,
    createdAt: "2026-11-01",
  },
  {
    id: "sp-5",
    title: "Landing interactiva para estudio creativo",
    author: "Valeria Cruz",
    category: "Web App",
    description:
      "Portafolio responsivo con animaciones fluidas, paleta generada en Creative Studio e imágenes optimizadas a WebP.",
    tags: ["Next.js", "WebP", "Landing"],
    likes: 33,
    createdAt: "2026-11-06",
  },
  {
    id: "sp-6",
    title: "Checklist de lanzamiento para SaaS con Supabase",
    author: "Andrés Luna",
    category: "Dev Tools",
    description:
      "Guía ejecutable para auditar políticas RLS, variables de entorno, backups y monitoreo antes de publicar a producción.",
    tags: ["Supabase", "RLS", "Seguridad"],
    likes: 46,
    createdAt: "2026-11-12",
  },
]

const STORAGE_KEY = "omnify.discover.shared-projects.v1"

interface PersistedState {
  likedIds: string[]
  userProjects: SharedProjectItem[]
}

function readPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { likedIds: [], userProjects: [] }
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    return {
      likedIds: Array.isArray(parsed.likedIds)
        ? parsed.likedIds.filter((v): v is string => typeof v === "string")
        : [],
      userProjects: Array.isArray(parsed.userProjects)
        ? parsed.userProjects
        : [],
    }
  } catch {
    return { likedIds: [], userProjects: [] }
  }
}

export function SharedProjectsTool() {
  const [search, setSearch] = useState("")
  const [category, setCategory] =
    useState<(typeof CATEGORIES)[number]>("Todas")
  const [sortBy, setSortBy] = useState<"popular" | "recent">("popular")
  const [likedIds, setLikedIds] = useState<string[]>([])
  const [userProjects, setUserProjects] = useState<SharedProjectItem[]>([])
  const [showForm, setShowForm] = useState(false)

  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [formCategory, setFormCategory] =
    useState<SharedProjectItem["category"]>("Web App")
  const [tagsInput, setTagsInput] = useState("")
  const [description, setDescription] = useState("")
  const [url, setUrl] = useState("")

  useEffect(() => {
    const state = readPersistedState()
    setLikedIds(state.likedIds)
    setUserProjects(state.userProjects)
  }, [])

  function saveState(nextLiked: string[], nextUserProjects: SharedProjectItem[]) {
    setLikedIds(nextLiked)
    setUserProjects(nextUserProjects)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          likedIds: nextLiked,
          userProjects: nextUserProjects,
        })
      )
    } catch {
      // Ignorar errores de cuota.
    }
  }

  const allProjects = useMemo(
    () => [...userProjects, ...DEMO_PROJECTS],
    [userProjects]
  )

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = allProjects.filter((project) => {
      if (category !== "Todas" && project.category !== category) return false
      if (!q) return true
      return `${project.title} ${project.author} ${project.description} ${project.tags.join(" ")}`
        .toLowerCase()
        .includes(q)
    })

    return [...list].sort((a, b) => {
      if (sortBy === "recent") {
        return b.createdAt.localeCompare(a.createdAt)
      }
      const likesA = a.likes + (likedIds.includes(a.id) ? 1 : 0)
      const likesB = b.likes + (likedIds.includes(b.id) ? 1 : 0)
      return likesB - likesA
    })
  }, [allProjects, category, likedIds, search, sortBy])

  function toggleLike(id: string) {
    const nextLiked = likedIds.includes(id)
      ? likedIds.filter((item) => item !== id)
      : [...likedIds, id]
    saveState(nextLiked, userProjects)
  }

  function handlePublish(event: React.FormEvent) {
    event.preventDefault()
    const cleanTitle = title.trim()
    const cleanAuthor = author.trim() || "Miembro de OMNIFY"
    const cleanDesc = description.trim()
    const cleanUrl = url.trim()

    if (!cleanTitle || !cleanDesc) {
      toast.error("Completa al menos el título y la descripción del proyecto.")
      return
    }

    if (
      cleanUrl &&
      !cleanUrl.startsWith("https://") &&
      !cleanUrl.startsWith("http://")
    ) {
      toast.error("El enlace debe comenzar con https:// o http://")
      return
    }

    const parsedTags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 5)

    const newProject: SharedProjectItem = {
      id: `user-${Date.now()}`,
      title: cleanTitle,
      author: cleanAuthor,
      category: formCategory,
      description: cleanDesc,
      tags: parsedTags.length > 0 ? parsedTags : [formCategory],
      likes: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      url: cleanUrl || undefined,
      isUserCreated: true,
    }

    saveState(likedIds, [newProject, ...userProjects])
    setTitle("")
    setAuthor("")
    setTagsInput("")
    setDescription("")
    setUrl("")
    setShowForm(false)
    toast.success("Proyecto publicado localmente en tu navegador.")
  }

  function handleDeleteUserProject(id: string) {
    const nextUserProjects = userProjects.filter((p) => p.id !== id)
    const nextLiked = likedIds.filter((item) => item !== id)
    saveState(nextLiked, nextUserProjects)
    toast.info("Proyecto local eliminado.")
  }

  return (
    <div className="space-y-6">
      <GlassPanel className="space-y-4 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar proyectos, autores o tecnologías..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-foreground/10 bg-foreground/[0.03] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSortBy("popular")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  sortBy === "popular"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Destacados
              </button>
              <button
                type="button"
                onClick={() => setSortBy("recent")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  sortBy === "recent"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Recientes
              </button>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={() => setShowForm((prev) => !prev)}
              className="gap-1.5"
            >
              {showForm ? (
                <>
                  <X className="size-4" />
                  Cerrar formulario
                </>
              ) : (
                <>
                  <Plus className="size-4" />
                  Publicar proyecto
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                category === cat
                  ? "border-pink-500/45 bg-pink-500/15 text-foreground"
                  : "border-foreground/10 bg-foreground/[0.03] text-muted-foreground hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </GlassPanel>

      {showForm && (
        <GlassPanel className="space-y-4 border-pink-500/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Compartir proyecto en la vitrina local
              </h2>
              <p className="text-xs text-muted-foreground">
                Tu publicación se guarda localmente en este navegador para
                previsualizarla junto al catálogo de demostración.
              </p>
            </div>
          </div>

          <form onSubmit={handlePublish} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Título del proyecto *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Generador de tarjetas OG"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Autor
              </label>
              <Input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Tu nombre o alias"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Categoría
              </label>
              <select
                value={formCategory}
                onChange={(e) =>
                  setFormCategory(
                    e.target.value as SharedProjectItem["category"]
                  )
                }
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                {CATEGORIES.filter((c) => c !== "Todas").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Etiquetas (separadas por coma)
              </label>
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Next.js, Canvas, UI"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-foreground">
                Descripción *
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explica qué resuelve tu proyecto y qué herramientas usaste..."
                rows={3}
                required
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-foreground">
                Enlace opcional (demo o repositorio)
              </label>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                type="url"
              />
            </div>

            <div className="flex justify-end gap-2 md:col-span-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" className="gap-1.5">
                <Sparkles className="size-4" />
                Publicar proyecto
              </Button>
            </div>
          </form>
        </GlassPanel>
      )}

      {filteredProjects.length === 0 ? (
        <GlassPanel className="p-10 text-center text-sm text-muted-foreground">
          No hay proyectos que coincidan con tu búsqueda actual.
        </GlassPanel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const isLiked = likedIds.includes(project.id)
            const displayLikes = project.likes + (isLiked ? 1 : 0)

            return (
              <GlassPanel
                key={project.id}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="text-[11px]">
                      {project.category}
                    </Badge>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-medium",
                        project.isUserCreated
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-foreground/[0.06] text-muted-foreground"
                      )}
                    >
                      {project.isUserCreated ? "Tu publicación (local)" : "Demo"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {project.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Por {project.author} · {project.createdAt}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-foreground/10 bg-foreground/[0.03] px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-foreground/10 pt-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleLike(project.id)}
                    className={cn(
                      "gap-1.5 text-xs",
                      isLiked
                        ? "text-pink-600 hover:text-pink-600 dark:text-pink-400"
                        : "text-muted-foreground"
                    )}
                  >
                    <Heart
                      className={cn("size-4", isLiked && "fill-current")}
                    />
                    <span>{displayLikes}</span>
                  </Button>

                  <div className="flex items-center gap-1.5">
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand-blue hover:underline dark:text-blue-400"
                      >
                        Abrir
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                    {project.isUserCreated && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleDeleteUserProject(project.id)}
                        aria-label={`Eliminar ${project.title}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </GlassPanel>
            )
          })}
        </div>
      )}
    </div>
  )
}
