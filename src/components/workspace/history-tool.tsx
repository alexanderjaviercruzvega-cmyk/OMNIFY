"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Clock, Search, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sections } from "@/lib/constants/navigation"
import {
  clearHistoryVisits,
  readHistoryVisits,
  removeHistoryVisit,
  type HistoryVisit,
} from "@/lib/workspace/history"
import { cn } from "@/lib/utils"

interface RecentRecord {
  id: string
  kind: "Proyecto" | "Tarea" | "Nota"
  title: string
  href: string
  date: string
}

export function HistoryTool({
  userKey,
  recentWorkspaceItems,
}: {
  userKey: string
  recentWorkspaceItems: RecentRecord[]
}) {
  const [visits, setVisits] = useState<HistoryVisit[]>([])
  const [search, setSearch] = useState("")
  const [sectionFilter, setSectionFilter] = useState("all")

  useEffect(() => {
    setVisits(readHistoryVisits(userKey))
  }, [userKey])

  const sectionNames = useMemo(
    () => new Map(sections.map((s) => [s.id, s.name])),
    []
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return visits.filter((item) => {
      if (sectionFilter !== "all" && item.section !== sectionFilter) return false
      if (!q) return true
      return `${item.toolName} ${sectionNames.get(item.section as never) ?? ""}`
        .toLowerCase()
        .includes(q)
    })
  }, [search, sectionFilter, sectionNames, visits])

  function formatRelative(iso: string) {
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso))
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]">
      <GlassPanel className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Herramientas visitadas recientemente</h2>
            <p className="text-xs text-muted-foreground">
              Se registra automáticamente en este navegador cada herramienta que
              abres.
            </p>
          </div>
          {visits.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                clearHistoryVisits(userKey)
                setVisits([])
                toast.info("Historial de navegación limpiado.")
              }}
              className="gap-1 text-muted-foreground"
            >
              <Trash2 className="size-3.5" />
              Limpiar todo
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-44">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en el historial..."
              className="h-9 pl-8 text-xs"
            />
          </div>
          <select
            value={sectionFilter}
            aria-label="Filtrar por sección"
            onChange={(e) => setSectionFilter(e.target.value)}
            className="flex h-9 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="all">Todas las secciones</option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-foreground/10 p-10 text-center">
            <Clock className="mx-auto size-7 text-muted-foreground/60" />
            <p className="mt-2 text-sm font-medium">Sin visitas registradas aún</p>
            <p className="mt-1 text-xs text-muted-foreground">
              A medida que abras herramientas en OMNIFY, aparecerán aquí para
              volver en un clic.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.02] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <Link
                    href={item.href}
                    className="truncate text-sm font-medium hover:underline"
                  >
                    {item.toolName}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span>
                      {sectionNames.get(item.section as never) ?? item.section}
                    </span>
                    <span>·</span>
                    <span className="font-mono">
                      {formatRelative(item.visitedAt)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Link
                    href={item.href}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "xs" }),
                      "gap-1"
                    )}
                  >
                    Abrir
                    <ArrowRight className="size-3" />
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() =>
                      setVisits(removeHistoryVisit(userKey, item.id))
                    }
                    aria-label={`Quitar ${item.toolName}`}
                  >
                    <X className="size-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>

      <GlassPanel className="h-fit space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Actividad reciente en Workspace</h2>
          <Badge variant="secondary">{recentWorkspaceItems.length}</Badge>
        </div>

        {recentWorkspaceItems.length === 0 ? (
          <p className="rounded-xl border border-dashed border-foreground/10 p-6 text-center text-xs text-muted-foreground">
            Cuando crees proyectos, tareas o notas en Supabase aparecerán aquí
            tus registros más recientes.
          </p>
        ) : (
          <ul className="space-y-2">
            {recentWorkspaceItems.map((item) => (
              <li key={`${item.kind}-${item.id}`}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between gap-2 rounded-lg border border-foreground/10 bg-foreground/[0.02] px-3 py-2.5 transition-colors hover:border-emerald-500/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {formatRelative(item.date)}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {item.kind}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>
    </div>
  )
}
