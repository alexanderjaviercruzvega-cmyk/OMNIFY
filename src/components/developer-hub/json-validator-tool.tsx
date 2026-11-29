"use client"

import { useMemo, useState } from "react"
import {
  AlertCircle,
  ArrowDownAZ,
  CheckCircle2,
  Minimize2,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  jsonToTypeScript,
  sortJsonKeys,
  validateJson,
} from "@/lib/developer-hub/json-tools"

const SAMPLE_JSON = `{
  "plataforma": "OMNIFY",
  "version": "0.4.0",
  "faseActual": 4,
  "seccionesActivas": ["Web Tools", "Developer Hub"],
  "configuracion": {
    "temaPredeterminado": "dark",
    "autenticacion": "supabase",
    "responsive": true
  }
}`

export function JsonValidatorTool() {
  const [source, setSource] = useState(SAMPLE_JSON)
  const [indentSpaces, setIndentSpaces] = useState<2 | 4>(2)
  const [outputTab, setOutputTab] = useState<"formatted" | "typescript">(
    "formatted"
  )

  const validation = useMemo(() => validateJson(source), [source])

  const outputCode = useMemo(() => {
    if (!validation.valid) return ""
    if (outputTab === "typescript") {
      return jsonToTypeScript(validation.parsed, "Root")
    }
    return JSON.stringify(validation.parsed, null, indentSpaces)
  }, [indentSpaces, outputTab, validation])

  function handleFormat() {
    if (!validation.valid) {
      toast.error("Corrige el error de sintaxis antes de formatear.")
      return
    }
    setSource(JSON.stringify(validation.parsed, null, indentSpaces))
    toast.success("JSON formateado.")
  }

  function handleMinify() {
    if (!validation.valid) {
      toast.error("Corrige el error de sintaxis antes de minificar.")
      return
    }
    setSource(JSON.stringify(validation.parsed))
    toast.success("JSON minificado.")
  }

  function handleSortKeys() {
    if (!validation.valid) {
      toast.error("Corrige el error de sintaxis antes de ordenar las claves.")
      return
    }
    const sorted = sortJsonKeys(validation.parsed)
    setSource(JSON.stringify(sorted, null, indentSpaces))
    toast.success("Claves ordenadas alfabéticamente.")
  }

  return (
    <div className="space-y-4">
      <GlassPanel className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {validation.valid ? (
            <Badge className="gap-1.5 border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" />
              JSON válido
            </Badge>
          ) : (
            <Badge className="gap-1.5 border border-destructive/30 bg-destructive/15 text-destructive">
              <AlertCircle className="size-3.5" />
              JSON inválido
            </Badge>
          )}

          {validation.valid && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted-foreground">
              <span>Raíz: {validation.stats.rootType}</span>
              <span>Claves: {validation.stats.totalKeys}</span>
              <span>Profundidad: {validation.stats.maxDepth}</span>
              <span>{validation.stats.bytes} B</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setIndentSpaces((prev) => (prev === 2 ? 4 : 2))}
          >
            Sangría: {indentSpaces} esp.
          </Button>
          <Button
            type="button"
            size="xs"
            onClick={handleFormat}
            disabled={!validation.valid}
            className="gap-1"
          >
            <Sparkles className="size-3" />
            Formatear
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleMinify}
            disabled={!validation.valid}
            className="gap-1"
          >
            <Minimize2 className="size-3" />
            Minificar
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleSortKeys}
            disabled={!validation.valid}
            className="gap-1"
          >
            <ArrowDownAZ className="size-3.5" />
            Ordenar claves
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setSource(SAMPLE_JSON)}
          >
            Ejemplo
          </Button>
        </div>
      </GlassPanel>

      {!validation.valid && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
        >
          <p className="font-medium">
            {validation.line && validation.column
              ? `Error en línea ${validation.line}, columna ${validation.column}`
              : "Error de sintaxis"}
          </p>
          <p className="mt-1 font-mono text-xs opacity-90">
            {validation.message}
          </p>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <CodeEditorPane
          label="Entrada JSON"
          languageBadge="JSON"
          value={source}
          onChange={setSource}
          downloadFilename="data.json"
          minHeightClass="h-[25rem]"
          placeholder='{"clave": "valor"}'
        />

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Tabs
              value={outputTab}
              onValueChange={(value) =>
                setOutputTab(value === "typescript" ? "typescript" : "formatted")
              }
            >
              <TabsList>
                <TabsTrigger value="formatted">JSON formateado</TabsTrigger>
                <TabsTrigger value="typescript">Tipos TypeScript</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <CodeEditorPane
            label={
              outputTab === "typescript"
                ? "Interfaces generadas"
                : "Salida formateada"
            }
            languageBadge={outputTab === "typescript" ? "TS" : "JSON"}
            value={outputCode}
            readOnly
            downloadFilename={
              outputTab === "typescript" ? "types.ts" : "formatted.json"
            }
            minHeightClass="h-[22.5rem]"
            placeholder="El resultado aparecerá cuando el JSON sea válido."
          />
        </div>
      </div>
    </div>
  )
}
