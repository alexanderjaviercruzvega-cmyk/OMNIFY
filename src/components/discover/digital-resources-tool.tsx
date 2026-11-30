"use client"

import { useMemo, useState } from "react"
import { Copy, ExternalLink, Search } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  demoDigitalResources,
  type DigitalResourceItem,
} from "@/lib/discover/data"
import { cn } from "@/lib/utils"

export function DigitalResourcesTool() {
  const [typeFilter, setTypeFilter] = useState<
    DigitalResourceItem["type"] | "Todos"
  >("Todos")
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return demoDigitalResources.filter((item) => {
      if (typeFilter !== "Todos" && item.type !== typeFilter) return false
      if (!q) return true
      return `${item.title} ${item.description} ${item.tags.join(" ")}`
        .toLowerCase()
        .includes(q)
    })
  }, [search, typeFilter])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            ["Todos", "Guía", "UI Kit", "Tipografía", "Cheatsheet", "Dataset"] as const
          ).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                typeFilter === type
                  ? "border-pink-500/45 bg-pink-500/15 text-foreground"
                  : "border-foreground/10 text-muted-foreground hover:text-foreground"
              )}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar recursos..."
            className="h-9 pl-8 text-xs"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((res) => (
          <GlassPanel
            key={res.id}
            className="flex flex-col justify-between gap-4 p-5"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="text-[10px]">
                  {res.type}
                </Badge>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {res.format}
                </span>
              </div>
              <h3 className="font-semibold leading-snug">{res.title}</h3>
              <p className="text-xs text-muted-foreground">{res.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {res.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px]">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1.5"
                )}
              >
                Abrir recurso
                <ExternalLink className="size-3.5" />
              </a>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Copiar enlace de ${res.title}`}
                onClick={async () => {
                  await navigator.clipboard.writeText(res.url)
                  toast.success("Enlace copiado.")
                }}
              >
                <Copy className="size-3.5" />
              </Button>
            </div>
          </GlassPanel>
        ))}
      </div>
    </div>
  )
}
