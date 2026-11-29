"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Check, Copy, Layers, RefreshCw, ShieldCheck, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  evaluatePasswordStrength,
  generateSecurePassword,
  type PasswordOptions,
} from "@/lib/web-tools/password"
import { cn } from "@/lib/utils"

const DEFAULT_OPTIONS: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
}

export function PasswordGeneratorTool() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULT_OPTIONS)
  const [password, setPassword] = useState("")
  const [batch, setBatch] = useState<string[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [copiedText, setCopiedText] = useState<string | null>(null)

  const strength = useMemo(() => evaluatePasswordStrength(options), [options])

  const regenerate = useCallback((nextOptions: PasswordOptions) => {
    const generated = generateSecurePassword(nextOptions)
    setPassword(generated)
    setBatch([])
    if (generated) {
      setHistory((prev) =>
        [generated, ...prev.filter((item) => item !== generated)].slice(0, 8)
      )
    }
  }, [])

  useEffect(() => {
    regenerate(DEFAULT_OPTIONS)
  }, [regenerate])

  function toggleOption(
    key: "uppercase" | "lowercase" | "numbers" | "symbols" | "excludeAmbiguous"
  ) {
    const next = { ...options, [key]: !options[key] }
    const hasAnyCharType =
      next.uppercase || next.lowercase || next.numbers || next.symbols
    if (!hasAnyCharType) {
      toast.info("Mantén al menos un tipo de carácter activado.")
      return
    }
    setOptions(next)
    regenerate(next)
  }

  function updateLength(nextLength: number) {
    const next = { ...options, length: nextLength }
    setOptions(next)
    regenerate(next)
  }

  function generateBatch() {
    const items = Array.from({ length: 5 }, () =>
      generateSecurePassword(options)
    ).filter(Boolean)
    setBatch(items)
  }

  async function copyPassword(value: string) {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopiedText(value)
      toast.success("Contraseña copiada al portapapeles.")
      window.setTimeout(() => {
        setCopiedText((current) => (current === value ? null : current))
      }, 1500)
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  const toggleItems: Array<{
    key: "uppercase" | "lowercase" | "numbers" | "symbols" | "excludeAmbiguous"
    label: string
    hint: string
  }> = [
    { key: "uppercase", label: "Mayúsculas", hint: "A – Z" },
    { key: "lowercase", label: "Minúsculas", hint: "a – z" },
    { key: "numbers", label: "Números", hint: "0 – 9" },
    { key: "symbols", label: "Símbolos", hint: "!@#$%&*" },
    {
      key: "excludeAmbiguous",
      label: "Evitar ambiguos",
      hint: "O, 0, l, 1, I",
    },
  ]

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
      <GlassPanel className="space-y-6 p-5 sm:p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-sm font-medium">Contraseña generada</Label>
            <Badge variant="secondary" className="gap-1 font-mono text-[11px]">
              <ShieldCheck className="size-3.5 text-brand-cyan" />
              {strength.label} · {strength.entropyBits} bits
            </Badge>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-brand-cyan/30 bg-background/70 p-3 sm:p-4">
            <code className="min-w-0 flex-1 break-all font-mono text-base font-semibold tracking-wide sm:text-lg">
              {password || "Generando..."}
            </code>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => copyPassword(password)}
              disabled={!password}
              aria-label="Copiar contraseña"
            >
              {copiedText === password ? (
                <Check className="size-4 text-emerald-500" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
            <Button
              type="button"
              size="icon"
              onClick={() => regenerate(options)}
              aria-label="Generar nueva contraseña"
            >
              <RefreshCw className="size-4" />
            </Button>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                strength.colorClass
              )}
              style={{ width: `${strength.score}%` }}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-foreground/10 pt-5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password-length">Longitud</Label>
            <span className="rounded-md bg-foreground/5 px-2.5 py-0.5 font-mono text-sm font-semibold tabular-nums">
              {options.length} caracteres
            </span>
          </div>
          <input
            id="password-length"
            type="range"
            min={8}
            max={64}
            value={options.length}
            onChange={(event) => updateLength(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-brand-violet"
          />
          <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>8</span>
            <span>16</span>
            <span>32</span>
            <span>48</span>
            <span>64</span>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {toggleItems.map((item) => {
            const checked = options[item.key]
            return (
              <button
                key={item.key}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleOption(item.key)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors",
                  checked
                    ? "border-brand-violet/40 bg-brand-violet/10"
                    : "border-foreground/10 bg-foreground/[0.02] hover:border-foreground/20"
                )}
              >
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {item.hint}
                  </p>
                </div>
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                    checked
                      ? "border-brand-violet bg-brand-violet text-white"
                      : "border-foreground/25"
                  )}
                >
                  {checked && <Check className="size-3.5" />}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-4">
          <p className="text-xs text-muted-foreground">
            Generación criptográfica local con{" "}
            <code className="font-mono">crypto.getRandomValues</code>. Ninguna
            clave sale de tu navegador.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={generateBatch}
            className="gap-1.5"
          >
            <Layers className="size-3.5" />
            Generar 5 opciones
          </Button>
        </div>

        {batch.length > 0 && (
          <div className="space-y-2 border-t border-foreground/10 pt-4">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Lote rápido
            </p>
            <ul className="space-y-2">
              {batch.map((item, idx) => (
                <li
                  key={`${idx}-${item}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-foreground/10 bg-foreground/[0.02] px-3 py-2"
                >
                  <code className="min-w-0 flex-1 truncate font-mono text-xs sm:text-sm">
                    {item}
                  </code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => copyPassword(item)}
                    aria-label="Copiar contraseña del lote"
                  >
                    {copiedText === item ? (
                      <Check className="size-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </GlassPanel>

      <GlassPanel className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Recientes en esta sesión</h2>
            <p className="text-xs text-muted-foreground">
              Se borran al recargar la página.
            </p>
          </div>
          {history.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setHistory([])}
              className="gap-1 text-muted-foreground"
            >
              <Trash2 className="size-3.5" />
              Limpiar
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Las contraseñas generadas durante esta sesión aparecerán aquí.
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((item) => (
              <li
                key={item}
                className="flex items-center justify-between gap-2 rounded-lg border border-foreground/10 bg-foreground/[0.02] px-3 py-2"
              >
                <code className="min-w-0 flex-1 truncate font-mono text-xs">
                  {item}
                </code>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => copyPassword(item)}
                  aria-label="Copiar contraseña del historial"
                >
                  {copiedText === item ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>
    </div>
  )
}
