"use client"

import { useMemo, useState } from "react"
import { ArrowLeftRight, Copy } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  convertUnitValue,
  formatUnitValue,
  getUnitCategory,
  unitCategories,
  type UnitCategoryId,
} from "@/lib/web-tools/units"
import { cn } from "@/lib/utils"

export function UnitConverterTool() {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>("length")
  const category = getUnitCategory(categoryId)
  const [fromId, setFromId] = useState(category.defaultFrom)
  const [toId, setToId] = useState(category.defaultTo)
  const [rawInput, setRawInput] = useState("1")

  const fromUnit =
    category.units.find((u) => u.id === fromId) ?? category.units[0]
  const toUnit =
    category.units.find((u) => u.id === toId) ?? category.units[1]

  const numericValue = useMemo(() => {
    const normalized = rawInput.trim().replace(",", ".")
    if (!normalized) return null
    const parsed = Number(normalized)
    return Number.isFinite(parsed) ? parsed : null
  }, [rawInput])

  const convertedValue = useMemo(() => {
    if (numericValue === null) return null
    return convertUnitValue(numericValue, fromUnit, toUnit)
  }, [fromUnit, numericValue, toUnit])

  const allEquivalences = useMemo(() => {
    if (numericValue === null) return []
    return category.units.map((unit) => ({
      unit,
      formatted: formatUnitValue(convertUnitValue(numericValue, fromUnit, unit)),
    }))
  }, [category.units, fromUnit, numericValue])

  function handleCategoryChange(nextId: UnitCategoryId) {
    const nextCategory = getUnitCategory(nextId)
    setCategoryId(nextId)
    setFromId(nextCategory.defaultFrom)
    setToId(nextCategory.defaultTo)
  }

  function handleSwap() {
    setFromId(toUnit.id)
    setToId(fromUnit.id)
  }

  async function handleCopy() {
    if (convertedValue === null) return
    const text = `${formatUnitValue(convertedValue)} ${toUnit.symbol}`
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`Copiado: ${text}`)
    } catch {
      toast.error("No se pudo copiar al portapapeles.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {unitCategories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleCategoryChange(item.id)}
            className={cn(
              "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
              item.id === categoryId
                ? "border-brand-cyan/40 bg-brand-cyan/15 text-foreground"
                : "border-foreground/10 bg-card/50 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
            )}
          >
            {item.name}
          </button>
        ))}
      </div>

      <GlassPanel className="space-y-6 p-5 sm:p-6">
        <div className="grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="unit-from-select">Desde</Label>
              <select
                id="unit-from-select"
                value={fromUnit.id}
                onChange={(event) => setFromId(event.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {category.units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name} ({unit.symbol})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="unit-amount">Valor</Label>
              <Input
                id="unit-amount"
                type="text"
                inputMode="decimal"
                value={rawInput}
                onChange={(event) => setRawInput(event.target.value)}
                placeholder="Escribe una cantidad"
                className="h-11 font-mono text-base"
              />
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            onClick={handleSwap}
            aria-label="Intercambiar unidades"
            className="mx-auto md:mb-0.5"
          >
            <ArrowLeftRight className="size-4" />
          </Button>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="unit-to-select">Hacia</Label>
              <select
                id="unit-to-select"
                value={toUnit.id}
                onChange={(event) => setToId(event.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {category.units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name} ({unit.symbol})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Resultado</Label>
              <div className="flex h-11 items-center justify-between gap-2 rounded-lg border border-brand-cyan/30 bg-brand-cyan/5 px-3">
                <span className="truncate font-mono text-base font-semibold tabular-nums">
                  {convertedValue !== null
                    ? `${formatUnitValue(convertedValue)} ${toUnit.symbol}`
                    : "—"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleCopy}
                  disabled={convertedValue === null}
                  aria-label="Copiar resultado"
                >
                  <Copy className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {numericValue !== null && (
          <p className="text-xs text-muted-foreground">
            Equivalencia directa: 1 {fromUnit.symbol} ={" "}
            {formatUnitValue(convertUnitValue(1, fromUnit, toUnit))}{" "}
            {toUnit.symbol}
          </p>
        )}
      </GlassPanel>

      <GlassPanel className="space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">
            Todas las equivalencias en {category.name.toLowerCase()}
          </h2>
          <span className="text-xs text-muted-foreground">
            {category.units.length} unidades
          </span>
        </div>

        {allEquivalences.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Escribe un número válido para ver la tabla de equivalencias.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {allEquivalences.map(({ unit, formatted }) => (
              <div
                key={unit.id}
                className={cn(
                  "rounded-lg border p-3.5 transition-colors",
                  unit.id === toUnit.id
                    ? "border-brand-cyan/40 bg-brand-cyan/10"
                    : "border-foreground/10 bg-foreground/[0.02]"
                )}
              >
                <p className="text-xs text-muted-foreground">{unit.name}</p>
                <p className="mt-1 truncate font-mono text-base font-semibold tabular-nums">
                  {formatted}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    {unit.symbol}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  )
}
