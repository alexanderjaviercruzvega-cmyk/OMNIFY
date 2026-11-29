"use client"

import { useRef } from "react"
import { Copy, Download, Eraser } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CodeEditorPaneProps {
  label: string
  languageBadge: string
  value: string
  onChange?: (next: string) => void
  readOnly?: boolean
  placeholder?: string
  downloadFilename?: string
  minHeightClass?: string
  actions?: React.ReactNode
  onKeyDown?: (event: React.KeyboardEvent<HTMLTextAreaElement>) => void
}

/**
 * Editor de código reutilizable con numeración de líneas sincronizada,
 * soporte real de tabulación (2 espacios), copia y descarga de archivo.
 */
export function CodeEditorPane({
  label,
  languageBadge,
  value,
  onChange,
  readOnly = false,
  placeholder,
  downloadFilename,
  minHeightClass = "h-80",
  actions,
  onKeyDown,
}: CodeEditorPaneProps) {
  const gutterRef = useRef<HTMLDivElement>(null)
  const lineCount = Math.max(1, value.split("\n").length)

  function handleScroll(event: React.UIEvent<HTMLTextAreaElement>) {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = event.currentTarget.scrollTop
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || readOnly || !onChange) return

    if (event.key === "Tab") {
      event.preventDefault()
      const textarea = event.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const nextValue = `${value.slice(0, start)}  ${value.slice(end)}`
      onChange(nextValue)
      requestAnimationFrame(() => {
        textarea.selectionStart = start + 2
        textarea.selectionEnd = start + 2
      })
    }
  }

  async function handleCopy() {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      toast.success("Código copiado al portapapeles.")
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  function handleDownload() {
    if (!value || !downloadFilename) return
    const blob = new Blob([value], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = downloadFilename
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Archivo ${downloadFilename} descargado.`)
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-foreground/10 bg-background/70">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground/10 bg-foreground/[0.03] px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">{label}</span>
          <span className="rounded bg-brand-blue/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-brand-blue uppercase dark:text-blue-300">
            {languageBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {actions}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            disabled={!value}
            aria-label={`Copiar ${label}`}
          >
            <Copy className="size-3.5" />
          </Button>
          {downloadFilename && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={handleDownload}
              disabled={!value}
              aria-label={`Descargar ${downloadFilename}`}
            >
              <Download className="size-3.5" />
            </Button>
          )}
          {!readOnly && onChange && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => onChange("")}
              disabled={!value}
              aria-label={`Limpiar ${label}`}
            >
              <Eraser className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      <div className={cn("relative flex overflow-hidden", minHeightClass)}>
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 overflow-hidden border-r border-foreground/10 bg-foreground/[0.02] py-3 pr-2.5 text-right font-mono text-xs leading-6 text-muted-foreground/70 select-none"
        >
          {Array.from({ length: lineCount }, (_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>

        <textarea
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={placeholder}
          aria-label={label}
          className="size-full resize-none bg-transparent p-3 font-mono text-xs leading-6 text-foreground outline-none placeholder:text-muted-foreground/60 scrollbar-slim sm:text-[13px]"
        />
      </div>

      <div className="flex items-center justify-between border-t border-foreground/10 bg-foreground/[0.02] px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
        <span>
          {lineCount} {lineCount === 1 ? "línea" : "líneas"}
        </span>
        <span>{value.length} caracteres</span>
      </div>
    </div>
  )
}
