"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Star } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { toggleFavoriteToolAction } from "@/lib/actions/workspace"
import { sections } from "@/lib/constants/navigation"
import { tools } from "@/lib/constants/tools"
import { readUserLocalData, writeUserLocalData } from "@/lib/workspace/local-store"
import type { StorageMode } from "@/lib/workspace/types"
import type { SectionId } from "@/types"
import { cn } from "@/lib/utils"

interface FavoritesToolProps {
  userId: string
  storageMode: StorageMode
  initialFavoriteIds: string[]
}

export function FavoritesTool({
  userId,
  storageMode,
  initialFavoriteIds,
}: FavoritesToolProps) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initialFavoriteIds)
  const [sectionFilter, setSectionFilter] = useState<SectionId | "all">("all")

  useEffect(() => {
    if (storageMode === "local") {
      setFavoriteIds(readUserLocalData<string[]>(userId, "favorites", []))
    }
  }, [storageMode, userId])

  const availableTools = useMemo(
    () =>
      tools.filter(
        (tool) => tool.status === "disponible" && tool.id !== "favorites"
      ),
    []
  )

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  const favoriteTools = useMemo(
    () => availableTools.filter((tool) => favoriteSet.has(tool.id)),
    [availableTools, favoriteSet]
  )

  const catalogTools = useMemo(
    () =>
      sectionFilter === "all"
        ? availableTools
        : availableTools.filter((t) => t.section === sectionFilter),
    [availableTools, sectionFilter]
  )

  const sectionNameMap = useMemo(
    () => new Map(sections.map((s) => [s.id, s.name])),
    []
  )

  async function toggleFavorite(toolId: string, toolName: string) {
    const isFav = favoriteSet.has(toolId)
    const next = isFav
      ? favoriteIds.filter((id) => id !== toolId)
      : [toolId, ...favoriteIds]

    setFavoriteIds(next)

    if (storageMode === "local") {
      writeUserLocalData(userId, "favorites", next)
      toast.success(
        isFav
          ? `"${toolName}" quitada de favoritos.`
          : `"${toolName}" añadida a favoritos.`
      )
      return
    }

    const res = await toggleFavoriteToolAction(toolId, !isFav)
    if (!res.ok) {
      setFavoriteIds(favoriteIds)
      toast.error(res.error ?? "No se pudo actualizar tus favoritos.")
      return
    }
    toast.success(
      isFav
        ? `"${toolName}" quitada de favoritos.`
        : `"${toolName}" guardada en favoritos.`
    )
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Tus accesos favoritos</h2>
          <Badge variant="secondary">{favoriteTools.length} guardados</Badge>
        </div>

        {favoriteTools.length === 0 ? (
          <GlassPanel className="flex flex-col items-center justify-center p-10 text-center">
            <Star className="size-8 text-amber-400/70" />
            <p className="mt-3 font-medium">Aún no marcas favoritos</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Marca con la estrella tus herramientas más usadas en el catálogo de
              abajo para acceder a ellas en un clic.
            </p>
          </GlassPanel>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {favoriteTools.map((tool) => {
              const Icon = tool.icon
              return (
                <GlassPanel
                  key={tool.id}
                  className="flex flex-col justify-between gap-4 border-amber-500/25 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                        <Icon className="size-5" />
                      </span>
                      <div>
                        <h3 className="font-medium leading-snug">{tool.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {sectionNameMap.get(tool.section)}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => void toggleFavorite(tool.id, tool.name)}
                      aria-label={`Quitar ${tool.name} de favoritos`}
                    >
                      <Star className="size-4 fill-amber-400 text-amber-400" />
                    </Button>
                  </div>

                  <Link
                    href={tool.href}
                    className={cn(
                      buttonVariants({ size: "sm" }),
                      "w-fit gap-1.5"
                    )}
                  >
                    Abrir herramienta
                    <ArrowRight className="size-3.5" />
                  </Link>
                </GlassPanel>
              )
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">
            Catálogo de herramientas disponibles
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSectionFilter("all")}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium",
                sectionFilter === "all"
                  ? "border-emerald-500/45 bg-emerald-500/15"
                  : "border-foreground/10 text-muted-foreground"
              )}
            >
              Todas
            </button>
            {sections
              .filter((s) =>
                availableTools.some((tool) => tool.section === s.id)
              )
              .map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setSectionFilter(section.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium",
                    sectionFilter === section.id
                      ? "border-emerald-500/45 bg-emerald-500/15"
                      : "border-foreground/10 text-muted-foreground"
                  )}
                >
                  {section.name}
                </button>
              ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {catalogTools.map((tool) => {
            const Icon = tool.icon
            const isFav = favoriteSet.has(tool.id)
            return (
              <GlassPanel
                key={tool.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-foreground/5">
                    <Icon className="size-4 text-foreground/80" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{tool.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {sectionNameMap.get(tool.section)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant={isFav ? "secondary" : "ghost"}
                  size="icon-sm"
                  onClick={() => void toggleFavorite(tool.id, tool.name)}
                  aria-label={
                    isFav
                      ? `Quitar ${tool.name} de favoritos`
                      : `Añadir ${tool.name} a favoritos`
                  }
                >
                  <Star
                    className={cn(
                      "size-4",
                      isFav
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    )}
                  />
                </Button>
              </GlassPanel>
            )
          })}
        </div>
      </section>
    </div>
  )
}
