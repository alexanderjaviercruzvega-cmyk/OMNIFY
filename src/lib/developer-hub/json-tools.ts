export interface JsonStats {
  rootType: string
  totalKeys: number
  maxDepth: number
  bytes: number
}

export type JsonValidationResult =
  | {
      valid: true
      parsed: unknown
      stats: JsonStats
    }
  | {
      valid: false
      message: string
      line?: number
      column?: number
    }

function getLineAndColumn(source: string, position: number) {
  const safePos = Math.max(0, Math.min(source.length, position))
  const before = source.slice(0, safePos)
  const lines = before.split("\n")
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  }
}

function inspectJson(value: unknown, depth = 1): { keys: number; maxDepth: number } {
  if (Array.isArray(value)) {
    let keys = 0
    let maxDepth = depth
    for (const item of value) {
      const child = inspectJson(item, depth + 1)
      keys += child.keys
      if (child.maxDepth > maxDepth) maxDepth = child.maxDepth
    }
    return { keys, maxDepth }
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
    let keys = entries.length
    let maxDepth = depth
    for (const [, childVal] of entries) {
      const child = inspectJson(childVal, depth + 1)
      keys += child.keys
      if (child.maxDepth > maxDepth) maxDepth = child.maxDepth
    }
    return { keys, maxDepth }
  }

  return { keys: 0, maxDepth: depth }
}

function describeRootType(value: unknown): string {
  if (Array.isArray(value)) return `Array (${value.length})`
  if (value === null) return "null"
  if (typeof value === "object") {
    return `Object (${Object.keys(value as Record<string, unknown>).length} claves)`
  }
  return typeof value
}

/** Valida JSON e identifica línea y columna exacta ante errores de sintaxis. */
export function validateJson(source: string): JsonValidationResult {
  if (!source.trim()) {
    return { valid: false, message: "Escribe o pega un JSON para validar." }
  }

  try {
    const parsed: unknown = JSON.parse(source)
    const { keys, maxDepth } = inspectJson(parsed)
    return {
      valid: true,
      parsed,
      stats: {
        rootType: describeRootType(parsed),
        totalKeys: keys,
        maxDepth,
        bytes: new TextEncoder().encode(source).length,
      },
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error de sintaxis en el JSON."

    const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i)
    if (lineColMatch) {
      return {
        valid: false,
        message,
        line: Number(lineColMatch[1]),
        column: Number(lineColMatch[2]),
      }
    }

    const posMatch = message.match(/position\s+(\d+)/i)
    if (posMatch) {
      const { line, column } = getLineAndColumn(source, Number(posMatch[1]))
      return { valid: false, message, line, column }
    }

    return { valid: false, message }
  }
}

/** Ordena recursivamente las claves de todos los objetos JSON alfabéticamente. */
export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortJsonKeys(item))
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(value as Record<string, unknown>).sort((a, b) =>
      a.localeCompare(b)
    )) {
      sorted[key] = sortJsonKeys((value as Record<string, unknown>)[key])
    }
    return sorted
  }
  return value
}

function toPascalCase(name: string) {
  const cleaned = name
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")
  return cleaned || "Item"
}

/** Genera definiciones TypeScript aproximadas a partir de un JSON válido. */
export function jsonToTypeScript(value: unknown, rootName = "Root"): string {
  const interfaces: string[] = []
  const usedNames = new Set<string>()

  function uniqueName(base: string) {
    let candidate = toPascalCase(base)
    let index = 2
    while (usedNames.has(candidate)) {
      candidate = `${toPascalCase(base)}${index}`
      index += 1
    }
    usedNames.add(candidate)
    return candidate
  }

  function inferType(val: unknown, hint: string): string {
    if (val === null) return "null"
    if (Array.isArray(val)) {
      if (val.length === 0) return "unknown[]"
      const itemTypes = Array.from(
        new Set(val.map((item) => inferType(item, `${hint}Item`)))
      )
      return itemTypes.length === 1
        ? `${itemTypes[0]}[]`
        : `(${itemTypes.join(" | ")})[]`
    }
    if (typeof val === "object") {
      const ifaceName = uniqueName(hint)
      const entries = Object.entries(val as Record<string, unknown>)
      const body = entries
        .map(([key, childVal]) => {
          const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
            ? key
            : JSON.stringify(key)
          return `  ${safeKey}: ${inferType(childVal, key)}`
        })
        .join("\n")
      interfaces.push(`export interface ${ifaceName} {\n${body}\n}`)
      return ifaceName
    }
    return typeof val
  }

  const rootType = inferType(value, rootName)
  if (interfaces.length === 0) {
    return `export type ${toPascalCase(rootName)} = ${rootType}`
  }

  return interfaces.reverse().join("\n\n")
}
