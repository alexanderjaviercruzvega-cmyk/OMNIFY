"use client"

import { useEffect, useMemo, useState } from "react"
import { Bookmark, ExternalLink, Search } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { demoApps, type DiscoverAppItem } from "@/lib/discover/data"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "omnify.discover.saved-apps.v1"

export function AppCatalogTool() {
  const [category, setCategory] = useState<DiscoverAppItem["category"] | "Todas">(
    "Todas"
  )
  const [search, setSearch] = useState("")
  const [onlySaved, setOnlySaved] = useState(false)
  const [savedIds, setSavedIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) setSavedIds(JSON.parse(saved) as string[])
    } catch {
      // Ignora error de almacenamiento.
    }
  }, [])

  function toggleSaved(id: string, name: string) {
    setSavedIds((prev) => {
      const exists = prev.includes(id)
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id]
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignora error.
      }
      toast.success(
        exists ? `"${name}" quitada de guardados.` : `"${name}" guardada.`
      )
      return next
    })
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return demoApps.filter((app) => {
      if (onlySaved && !savedIds.includes(app.id)) return false
      if (category !== "Todas" && app.category !== category) return false
      if (!q) return true
      return `${app.name} ${app.tagline} ${app.description} ${app.tags.join(" ")}`
        .toLowerCase()
        .includes(q)
    })
  }, [category, onlySaved, savedIds, search])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            ["Todas", "Desarrollo", "Diseño", "Productividad", "IA & Datos"] as const
          ).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                category === item
                  ? "border-pink-500/45 bg-pink-500/15 text-foreground"
                  : "border-foreground/10 text-muted-foreground hover:text-foreground"
              )}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlySaved((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              onlySaved
                ? "border-amber-500/45 bg-amber-500/15 text-foreground"
                : "border-foreground/10 text-muted-foreground hover:text-foreground"
            )}
          >
            <Bookmark className="size-3" />
            Guardadas ({savedIds.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar aplicaciones..."
            className="h-9 pl-8 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <GlassPanel className="p-10 text-center text-sm text-muted-foreground">
          No se encontraron aplicaciones con ese criterio.
        </GlassPanel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((app) => {
            const saved = savedIds.includes(app.id)
            return (
              <GlassPanel
                key={app.id}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{app.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {app.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="secondary" className="text-[10px]">
                        {app.pricing}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => toggleSaved(app.id, app.name)}
                        aria-label={`Guardar ${app.name}`}
                      >
                        <Bookmark
                          className={cn(
                            "size-3.5",
                            saved
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground"
                          )}
                        />
                      </Button>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-foreground/90">
                    {app.tagline}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {app.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {app.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "w-fit gap-1.5"
                  )}
                >
                  Visitar sitio
                  <ExternalLink className="size-3.5" />
                </a>
              </GlassPanel>
            )
          })}
        </div>
      )}
    </div>
  )
}
