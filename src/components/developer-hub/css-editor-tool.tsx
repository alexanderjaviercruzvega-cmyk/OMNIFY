"use client"

import { useMemo, useState } from "react"
import { Code2, Minimize2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { CodeEditorPane } from "@/components/developer-hub/code-editor-pane"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { formatCode, minifyCode } from "@/lib/developer-hub/formatter"
import { buildHtmlPreviewDoc } from "@/lib/developer-hub/sandbox-preview"

const CSS_PRESETS = [
  {
    id: "glass",
    name: "Tarjeta Glass",
    html: `<div class="stage">
  <article class="card">
    <span class="pill">OMNIFY CSS</span>
    <h2>Efecto Glassmorphism</h2>
    <p>Modifica bordes, desenfoque, sombras y degradados en tiempo real.</p>
    <button class="cta">Acción principal</button>
  </article>
</div>`,
    css: `.stage {
  min-height: 320px;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at top left, rgba(139, 92, 246, 0.35), transparent 55%),
              radial-gradient(circle at bottom right, rgba(34, 211, 238, 0.25), transparent 55%);
  border-radius: 16px;
  padding: 20px;
}

.card {
  max-width: 340px;
  padding: 24px;
  border-radius: 18px;
  background: rgba(17, 20, 42, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(16px);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
}

.pill {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #38bdf8;
  text-transform: uppercase;
}

.card h2 {
  margin: 10px 0 8px;
  font-size: 20px;
}

.card p {
  margin: 0 0 18px;
  color: #9ba3c7;
  font-size: 14px;
}

.cta {
  width: 100%;
  padding: 10px 16px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(120deg, #8b5cf6, #3b82f6, #22d3ee);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.cta:hover {
  transform: translateY(-2px);
  opacity: 0.92;
}`,
  },
  {
    id: "grid",
    name: "Grid Responsive",
    html: `<div class="grid">
  <div class="box">01 · Diseño</div>
  <div class="box">02 · Código</div>
  <div class="box">03 · Datos</div>
  <div class="box">04 · Despliegue</div>
</div>`,
    css: `.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 14px;
}

.box {
  padding: 24px 16px;
  border-radius: 14px;
  border: 1px solid rgba(139, 92, 246, 0.35);
  background: linear-gradient(145deg, rgba(139, 92, 246, 0.18), rgba(59, 130, 246, 0.08));
  font-weight: 600;
  text-align: center;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.box:hover {
  transform: translateY(-4px);
  border-color: #22d3ee;
}`,
  },
  {
    id: "pulse",
    name: "Animación Neón",
    html: `<div class="center">
  <button class="neon-btn">OMNIFY Live</button>
</div>`,
    css: `.center {
  min-height: 300px;
  display: grid;
  place-items: center;
}

.neon-btn {
  padding: 14px 28px;
  border-radius: 999px;
  border: 1px solid #38bdf8;
  background: rgba(56, 189, 248, 0.12);
  color: #e9ebf8;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  animation: glow 2.4s ease-in-out infinite;
}

@keyframes glow {
  0%, 100% {
    box-shadow: 0 0 12px rgba(56, 189, 248, 0.35);
  }
  50% {
    box-shadow: 0 0 28px rgba(139, 92, 246, 0.75);
  }
}`,
  },
]

export function CssEditorTool() {
  const [css, setCss] = useState(CSS_PRESETS[0].css)
  const [html, setHtml] = useState(CSS_PRESETS[0].html)
  const [showHtmlEditor, setShowHtmlEditor] = useState(false)

  const srcDoc = useMemo(() => buildHtmlPreviewDoc(html, css), [css, html])

  function handleFormat() {
    setCss(formatCode(css, "css", "2"))
    toast.success("CSS formateado.")
  }

  function handleMinify() {
    setCss(minifyCode(css, "css"))
    toast.success("CSS minificado.")
  }

  function applyPreset(preset: (typeof CSS_PRESETS)[number]) {
    setCss(preset.css)
    setHtml(preset.html)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CSS_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              type="button"
              variant="outline"
              size="xs"
              onClick={() => applyPreset(preset)}
            >
              {preset.name}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={showHtmlEditor ? "secondary" : "outline"}
            size="xs"
            onClick={() => setShowHtmlEditor((v) => !v)}
            className="gap-1"
          >
            <Code2 className="size-3.5" />
            {showHtmlEditor ? "Ocultar HTML de prueba" : "Editar HTML de prueba"}
          </Button>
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
            variant="outline"
            size="xs"
            onClick={handleMinify}
            className="gap-1"
          >
            <Minimize2 className="size-3" />
            Minificar
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-4">
          <CodeEditorPane
            label="Hoja de estilos CSS"
            languageBadge="CSS"
            value={css}
            onChange={setCss}
            downloadFilename="styles.css"
            minHeightClass={showHtmlEditor ? "h-64" : "h-[26rem]"}
            placeholder=".card { border-radius: 16px; }"
          />

          {showHtmlEditor && (
            <CodeEditorPane
              label="HTML de prueba"
              languageBadge="HTML"
              value={html}
              onChange={setHtml}
              minHeightClass="h-44"
              placeholder="<div class='card'>Vista previa</div>"
            />
          )}
        </div>

        <GlassPanel className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-foreground/10 bg-foreground/[0.03] px-3 py-2">
            <span className="text-xs font-medium">Resultado visual en vivo</span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Sandbox aislado
            </span>
          </div>

          <div className="h-[26rem] flex-1 bg-[#070915] p-3">
            <iframe
              title="Vista previa CSS"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="size-full rounded-lg border border-white/10 bg-[#0b0e20]"
            />
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
