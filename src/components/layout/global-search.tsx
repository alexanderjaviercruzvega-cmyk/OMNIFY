"use client"

import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Search } from "lucide-react"
import { toast } from "sonner"

import { usePreferences } from "@/components/providers/preferences-provider"
import { Input } from "@/components/ui/input"
import { sections } from "@/lib/constants/navigation"
import { tools } from "@/lib/constants/tools"

interface SearchResult {
  key: string
  name: string
  group: string
  icon: React.ComponentType<{ className?: string }>
  onSelect: () => void
}

/**
 * Buscador global (interfaz). Filtra el registro de secciones y herramientas.
 * Se abre con clic o con Ctrl/⌘ + K.
 */
export function GlobalSearch() {
  const router = useRouter()
  const { t } = usePreferences()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  function close() {
    setOpen(false)
    setQuery("")
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => {
          if (value) setQuery("")
          return !value
        })
      }
      if (event.key === "Escape") {
        setOpen(false)
        setQuery("")
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase()

    function go(href: string) {
      close()
      router.push(href)
    }

    const sectionResults = sections
      .filter((s) => !q || `${s.name} ${s.description}`.toLowerCase().includes(q))
      .map((s) => ({
        key: `section-${s.id}`,
        name: s.name,
        group: t.search.sectionGroup,
        icon: s.icon,
        onSelect: () => go(s.href),
      }))

    const toolResults = tools
      .filter((tool) => !q || `${tool.name} ${tool.description}`.toLowerCase().includes(q))
      .map((tool) => ({
        key: `tool-${tool.id}`,
        name: tool.name,
        group:
          tool.status === "disponible"
            ? t.search.toolAvailable
            : t.search.toolUpcoming,
        icon: tool.icon,
        onSelect: () => {
          if (tool.status === "disponible") {
            go(tool.href)
            return
          }
          close()
          toast.info(`${tool.name} estará disponible próximamente.`)
        },
      }))

    // Sin búsqueda: acceso rápido a las secciones.
    return q ? [...sectionResults, ...toolResults] : sectionResults
  }, [query, router, t.search.sectionGroup, t.search.toolAvailable, t.search.toolUpcoming])

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Buscador global de OMNIFY"
          className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={close}
          />
          <motion.div
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-foreground/10 bg-popover/95 shadow-2xl backdrop-blur-xl"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div className="border-b p-3">
              <Input
                autoFocus
                placeholder={t.search.inputPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-10 border-0 bg-transparent text-base focus-visible:ring-0 dark:bg-transparent"
              />
            </div>

            {results.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                {t.search.empty}
              </p>
            ) : (
              <ul className="max-h-80 overflow-y-auto p-1.5 scrollbar-slim">
                {results.map((result) => {
                  const Icon = result.icon
                  return (
                    <li key={result.key}>
                      <button
                        type="button"
                        onClick={result.onSelect}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-foreground/5"
                      >
                        <Icon className="size-4 shrink-0 text-muted-foreground" />
                        <span className="flex-1 truncate">{result.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {result.group}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      <button
        type="button"
        aria-label={t.search.placeholder}
        onClick={() => setOpen(true)}
        className="flex size-9 items-center justify-center gap-2 rounded-lg border border-border/70 bg-foreground/5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground sm:h-9 sm:w-full sm:max-w-md sm:justify-start sm:px-3"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden text-sm sm:inline">
          {t.search.placeholder}
        </span>
        <kbd className="ml-auto hidden rounded border border-border/70 px-1.5 py-0.5 font-mono text-[10px] font-medium sm:inline">
          Ctrl K
        </kbd>
      </button>

      {mounted ? createPortal(modal, document.body) : null}
    </>
  )
}
