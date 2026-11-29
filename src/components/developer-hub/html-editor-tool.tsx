"use client"

import { useMemo, useState } from "react"
import { Monitor, Play, RotateCcw, Smartphone, Sparkles, Tablet } from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { formatCode } from "@/lib/developer-hub/formatter"
import { buildHtmlPreviewDoc } from "@/lib/developer-hub/sandbox-preview"
import { cn } from "@/lib/utils"

type Viewport = "desktop" | "tablet" | "mobile"

const HTML_TEMPLATES: Array<{ id: string; name: string; code: string }> = [
  {
    id: "card",
    name: "Tarjeta moderna",
    code: `<section style="max-width:420px;margin:24px auto;padding:24px;border-radius:16px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);">
  <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(139,92,246,0.2);color:#c4b5fd;font-size:12px;font-weight:600;">
    OMNIFY · HTML
  </span>
  <h1 style="margin:14px 0 8px;font-size:24px;">Vista previa en tiempo real</h1>
  <p style="margin:0 0 18px;color:#9ca3c9;font-size:14px;">
    Edita el código HTML de la izquierda y observa el resultado instantáneamente en un contenedor aislado.
  </p>
  <button onclick="this.textContent='¡Interacción activa!'" style="padding:10px 16px;border:0;border-radius:10px;background:linear-gradient(120deg,#8b5cf6,#3b82f6,#22d3ee);color:#fff;font-weight:600;cursor:pointer;">
    Probar botón
  </button>
</section>`,
  },
  {
    id: "form",
    name: "Formulario de contacto",
    code: `<form onsubmit="event.preventDefault();document.getElementById('msg').textContent='Formulario enviado correctamente.';" style="max-width:420px;margin:20px auto;display:grid;gap:12px;">
  <h2 style="margin:0;">Contacto rápido</h2>
  <label style="display:grid;gap:4px;font-size:13px;">
    Nombre
    <input required placeholder="Tu nombre" style="padding:10px;border-radius:8px;border:1px solid #2b325c;background:#111633;color:#fff;" />
  </label>
  <label style="display:grid;gap:4px;font-size:13px;">
    Correo
    <input required type="email" placeholder="tu@correo.com" style="padding:10px;border-radius:8px;border:1px solid #2b325c;background:#111633;color:#fff;" />
  </label>
  <button type="submit" style="padding:10px;border:0;border-radius:8px;background:#7c3aed;color:#fff;font-weight:600;cursor:pointer;">
    Enviar
  </button>
  <p id="msg" style="margin:0;font-size:13px;color:#34d399;"></p>
</form>`,
  },
  {
    id: "table",
    name: "Tabla de datos",
    code: `<table style="width:100%;border-collapse:collapse;font-size:14px;">
  <thead>
    <tr style="border-bottom:1px solid #262c52;text-align:left;color:#9ca3c9;">
      <th style="padding:10px;">Módulo</th>
      <th style="padding:10px;">Estado</th>
      <th style="padding:10px;">Fase</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom:1px solid #1b2040;">
      <td style="padding:10px;">Web Tools</td>
      <td style="padding:10px;color:#34d399;">Disponible</td>
      <td style="padding:10px;">Fase 3</td>
    </tr>
    <tr>
      <td style="padding:10px;">Developer Hub</td>
      <td style="padding:10px;color:#38bdf8;">En uso</td>
      <td style="padding:10px;">Fase 4</td>
    </tr>
  </tbody>
</table>`,
  },
]

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  desktop: "w-full",
  tablet: "w-[768px] max-w-full",
  mobile: "w-[375px] max-w-full",
}

export function HtmlEditorTool() {
  const [code, setCode] = useState(HTML_TEMPLATES[0].code)
  const [renderedCode, setRenderedCode] = useState(HTML_TEMPLATES[0].code)
  const [autoPreview, setAutoPreview] = useState(true)
  const [viewport, setViewport] = useState<Viewport>("desktop")

  const previewSource = autoPreview ? code : renderedCode
  const srcDoc = useMemo(() => buildHtmlPreviewDoc(previewSource), [previewSource])

  function handleFormat() {
    try {
      const formatted = formatCode(code, "html", "2")
      setCode(formatted)
      if (!autoPreview) setRenderedCode(formatted)
      toast.success("HTML formateado correctamente.")
    } catch {
      toast.error("No se pudo formatear el HTML.")
    }
  }

  function loadTemplate(templateCode: string) {
    setCode(templateCode)
    setRenderedCode(templateCode)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {HTML_TEMPLATES.map((template) => (
            <Button
              key={template.id}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => loadTemplate(template.code)}
            >
              {template.name}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={autoPreview ? "secondary" : "outline"}
            size="xs"
            onClick={() => {
              const next = !autoPreview
              setAutoPreview(next)
              if (next) setRenderedCode(code)
            }}
          >
            Vista en vivo: {autoPreview ? "Sí" : "Manual"}
          </Button>
          {!autoPreview && (
            <Button
              type="button"
              size="xs"
              onClick={() => setRenderedCode(code)}
              className="gap-1"
            >
              <Play className="size-3" />
              Actualizar
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={handleFormat}
            className="gap-1"
          >
            <Sparkles className="size-3" />
            Formatear
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => loadTemplate(HTML_TEMPLATES[0].code)}
            className="gap-1 text-muted-foreground"
          >
            <RotateCcw className="size-3" />
            Restablecer
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <CodeEditorPane
          label="Código HTML"
          languageBadge="HTML"
          value={code}
          onChange={setCode}
          downloadFilename="index.html"
          minHeightClass="h-[26rem]"
          placeholder="<h1>Hola desde OMNIFY</h1>"
        />

        <GlassPanel className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-foreground/10 bg-foreground/[0.03] px-3 py-2">
            <span className="text-xs font-medium">Vista previa aislada</span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant={viewport === "desktop" ? "secondary" : "ghost"}
                size="icon-xs"
                onClick={() => setViewport("desktop")}
                aria-label="Vista escritorio"
              >
                <Monitor className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant={viewport === "tablet" ? "secondary" : "ghost"}
                size="icon-xs"
                onClick={() => setViewport("tablet")}
                aria-label="Vista tableta"
              >
                <Tablet className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant={viewport === "mobile" ? "secondary" : "ghost"}
                size="icon-xs"
                onClick={() => setViewport("mobile")}
                aria-label="Vista móvil"
              >
                <Smartphone className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex h-[26rem] flex-1 justify-center overflow-auto bg-[#070915] p-3">
            <iframe
              title="Vista previa HTML"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className={cn(
                "h-full rounded-lg border border-white/10 bg-[#0b0e20] transition-[width] duration-200",
                VIEWPORT_WIDTHS[viewport]
              )}
            />
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
