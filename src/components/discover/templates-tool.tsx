"use client"

import { useState } from "react"
import { Copy, Download } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { demoTemplates } from "@/lib/discover/data"
import { cn } from "@/lib/utils"

export function TemplatesTool() {
  const [selectedId, setSelectedId] = useState(demoTemplates[0].id)

  const active =
    demoTemplates.find((item) => item.id === selectedId) ?? demoTemplates[0]

  async function handleCopy() {
    await navigator.clipboard.writeText(active.content)
    toast.success(`Plantilla "${active.title}" copiada.`)
  }

  function handleDownload() {
    const blob = new Blob([active.content], {
      type: "text/plain;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = active.filename
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Archivo ${active.filename} descargado.`)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.5fr)]">
      <div className="space-y-2.5">
        {demoTemplates.map((template) => {
          const isSelected = template.id === active.id
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => setSelectedId(template.id)}
              className="block w-full text-left"
            >
              <GlassPanel
                className={cn(
                  "space-y-1.5 p-4 transition-colors",
                  isSelected
                    ? "border-pink-500/45 bg-pink-500/10"
                    : "hover:border-foreground/20"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {template.category}
                  </Badge>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {template.format}
                  </Badge>
                </div>
                <h3 className="text-sm font-semibold">{template.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {template.description}
                </p>
              </GlassPanel>
            </button>
          )
        })}
      </div>

      <GlassPanel className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-foreground/10 pb-4">
          <div>
            <h2 className="text-lg font-semibold">{active.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Archivo listo para usar: <code className="font-mono">{active.filename}</code>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopy()}
              className="gap-1.5"
            >
              <Copy className="size-3.5" />
              Copiar
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleDownload}
              className="gap-1.5"
            >
              <Download className="size-3.5" />
              Descargar
            </Button>
          </div>
        </div>

        <pre className="max-h-[28rem] overflow-auto rounded-xl border border-foreground/10 bg-background/80 p-4 font-mono text-xs leading-relaxed scrollbar-slim">
          <code>{active.content}</code>
        </pre>
      </GlassPanel>
    </div>
  )
}
