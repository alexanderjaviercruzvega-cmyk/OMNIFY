"use client"

import { useEffect, useMemo, useState } from "react"
import { BookmarkPlus, Copy, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  renderSnippetTemplate,
  SNIPPET_LANGUAGES,
  snippetTemplates,
  type CustomSnippet,
  type SnippetLanguage,
} from "@/lib/developer-hub/snippets"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "omnify.developer-hub.custom-snippets.v1"

const FILE_EXT: Record<SnippetLanguage, string> = {
  html: "html",
  css: "css",
  javascript: "js",
  typescript: "ts",
  react: "tsx",
  sql: "sql",
}

export function SnippetGeneratorTool() {
  const [view, setView] = useState<"templates" | "custom">("templates")
  const [languageFilter, setLanguageFilter] = useState<SnippetLanguage | "all">(
    "all"
  )
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState(snippetTemplates[0].id)
  const [variableValues, setVariableValues] = useState<Record<string, string>>(
    {}
  )

  const [customSnippets, setCustomSnippets] = useState<CustomSnippet[]>([])
  const [newTitle, setNewTitle] = useState("")
  const [newLanguage, setNewLanguage] = useState<SnippetLanguage>("typescript")
  const [newCode, setNewCode] = useState("")

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as CustomSnippet[]
        if (Array.isArray(parsed)) setCustomSnippets(parsed)
      }
    } catch {
      // Ignora almacenamiento bloqueado o dañado.
    }
  }, [])

  function persistCustom(next: CustomSnippet[]) {
    setCustomSnippets(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      toast.error("No se pudo guardar en el almacenamiento del navegador.")
    }
  }

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase()
    return snippetTemplates.filter((item) => {
      if (languageFilter !== "all" && item.language !== languageFilter) {
        return false
      }
      if (!q) return true
      return `${item.title} ${item.description} ${item.category} ${item.language}`
        .toLowerCase()
        .includes(q)
    })
  }, [languageFilter, search])

  const activeTemplate =
    snippetTemplates.find((item) => item.id === selectedId) ??
    snippetTemplates[0]

  const generatedCode = useMemo(
    () => renderSnippetTemplate(activeTemplate, variableValues),
    [activeTemplate, variableValues]
  )

  function selectTemplate(id: string) {
    setSelectedId(id)
    setVariableValues({})
  }

  function handleCreateCustom(event: React.FormEvent) {
    event.preventDefault()
    if (!newTitle.trim() || !newCode.trim()) {
      toast.info("Escribe un título y el código del fragmento.")
      return
    }
    const created: CustomSnippet = {
      id: `${Date.now()}`,
      title: newTitle.trim(),
      language: newLanguage,
      code: newCode,
      createdAt: new Date().toLocaleDateString("es-MX"),
    }
    persistCustom([created, ...customSnippets])
    setNewTitle("")
    setNewCode("")
    toast.success("Fragmento guardado localmente en tu navegador.")
  }

  async function copyCustomCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      toast.success("Fragmento copiado al portapapeles.")
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={view}
          onValueChange={(value) =>
            setView(value === "custom" ? "custom" : "templates")
          }
        >
          <TabsList>
            <TabsTrigger value="templates">
              Plantillas ({snippetTemplates.length})
            </TabsTrigger>
            <TabsTrigger value="custom">
              Mis fragmentos ({customSnippets.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {view === "templates" && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filtrar fragmentos..."
              className="h-9 pl-9 text-sm"
            />
          </div>
        )}
      </div>

      {view === "templates" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {SNIPPET_LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => setLanguageFilter(lang.id)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  languageFilter === lang.id
                    ? "border-brand-blue/45 bg-brand-blue/15 text-foreground"
                    : "border-foreground/10 bg-foreground/[0.02] text-muted-foreground hover:text-foreground"
                )}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.4fr)]">
            <GlassPanel className="space-y-2 p-3">
              {filteredTemplates.length === 0 ? (
                <p className="p-6 text-center text-sm text-muted-foreground">
                  No se encontraron plantillas con ese filtro.
                </p>
              ) : (
                <ul className="max-h-[30rem] space-y-1.5 overflow-y-auto pr-1 scrollbar-slim">
                  {filteredTemplates.map((item) => {
                    const selected = item.id === activeTemplate.id
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => selectTemplate(item.id)}
                          className={cn(
                            "flex w-full flex-col gap-1 rounded-lg border p-3 text-left transition-colors",
                            selected
                              ? "border-brand-blue/45 bg-brand-blue/10"
                              : "border-transparent hover:border-foreground/10 hover:bg-foreground/[0.03]"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">
                              {item.title}
                            </span>
                            <Badge
                              variant="secondary"
                              className="shrink-0 font-mono text-[10px] uppercase"
                            >
                              {item.language}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {item.description}
                          </p>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </GlassPanel>

            <div className="space-y-4">
              {activeTemplate.variables.length > 0 && (
                <GlassPanel className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold">
                      Personalizar parámetros
                    </h2>
                    <span className="text-xs text-muted-foreground">
                      {activeTemplate.category}
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeTemplate.variables.map((variable) => (
                      <div key={variable.key} className="space-y-1.5">
                        <Label htmlFor={`var-${variable.key}`} className="text-xs">
                          {variable.label}
                        </Label>
                        <Input
                          id={`var-${variable.key}`}
                          value={
                            variableValues[variable.key] ?? variable.defaultValue
                          }
                          onChange={(event) =>
                            setVariableValues((prev) => ({
                              ...prev,
                              [variable.key]: event.target.value,
                            }))
                          }
                          placeholder={variable.defaultValue}
                          className="h-9 font-mono text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </GlassPanel>
              )}

              <CodeEditorPane
                label={activeTemplate.title}
                languageBadge={activeTemplate.language}
                value={generatedCode}
                readOnly
                downloadFilename={`${activeTemplate.id}.${FILE_EXT[activeTemplate.language]}`}
                minHeightClass="h-80"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(300px,1fr)_minmax(0,1.3fr)]">
          <GlassPanel className="p-5">
            <form onSubmit={handleCreateCustom} className="space-y-4">
              <div>
                <h2 className="font-semibold">Nuevo fragmento personal</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Se guarda localmente en tu navegador (localStorage).
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="custom-title">Título</Label>
                <Input
                  id="custom-title"
                  value={newTitle}
                  onChange={(event) => setNewTitle(event.target.value)}
                  placeholder="Ej. Hook de teclado personalizado"
                  className="h-10"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="custom-lang">Lenguaje</Label>
                <select
                  id="custom-lang"
                  value={newLanguage}
                  onChange={(event) =>
                    setNewLanguage(event.target.value as SnippetLanguage)
                  }
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {SNIPPET_LANGUAGES.filter((l) => l.id !== "all").map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="custom-code">Código</Label>
                <Textarea
                  id="custom-code"
                  value={newCode}
                  onChange={(event) => setNewCode(event.target.value)}
                  placeholder="Pega o escribe tu fragmento reutilizable..."
                  className="min-h-40 font-mono text-xs"
                  required
                />
              </div>

              <Button type="submit" className="w-full gap-1.5">
                <BookmarkPlus className="size-4" />
                Guardar fragmento
              </Button>
            </form>
          </GlassPanel>

          <GlassPanel className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Guardados en este navegador</h2>
              <Badge variant="secondary">{customSnippets.length}</Badge>
            </div>

            {customSnippets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-foreground/10 p-8 text-center">
                <p className="text-sm font-medium">Aún no guardas fragmentos</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Crea tus plantillas frecuentes a la izquierda para tenerlas
                  siempre a mano.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {customSnippets.map((item) => (
                  <li
                    key={item.id}
                    className="space-y-2 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{item.title}</span>
                        <Badge
                          variant="secondary"
                          className="font-mono text-[10px] uppercase"
                        >
                          {item.language}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => copyCustomCode(item.code)}
                          aria-label={`Copiar ${item.title}`}
                        >
                          <Copy className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => {
                            persistCustom(
                              customSnippets.filter((s) => s.id !== item.id)
                            )
                            toast.info("Fragmento eliminado.")
                          }}
                          aria-label={`Eliminar ${item.title}`}
                        >
                          <Trash2 className="size-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                    <pre className="max-h-40 overflow-auto rounded-lg bg-background/70 p-2.5 font-mono text-xs scrollbar-slim">
                      <code>{item.code}</code>
                    </pre>
                  </li>
                ))}
              </ul>
            )}
          </GlassPanel>
        </div>
      )}
    </div>
  )
}
