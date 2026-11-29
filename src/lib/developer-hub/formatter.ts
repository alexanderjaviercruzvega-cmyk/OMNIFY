export type CodeLanguage = "javascript" | "html" | "css" | "json"
export type IndentOption = "2" | "4" | "tab"

function resolveIndent(option: IndentOption): string {
  if (option === "4") return "    "
  if (option === "tab") return "\t"
  return "  "
}

const VOID_HTML_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
])

function formatHtml(source: string, indentUnit: string): string {
  const tokens = source
    .trim()
    .replace(/>\s+</g, "><")
    .match(/<!--[\s\S]*?-->|<![^>]+>|<\/?[a-zA-Z][^>]*>|[^<]+/g)

  if (!tokens) return ""

  const lines: string[] = []
  let depth = 0

  for (const rawToken of tokens) {
    const token = rawToken.trim()
    if (!token) continue

    if (token.startsWith("</")) {
      depth = Math.max(0, depth - 1)
      lines.push(`${indentUnit.repeat(depth)}${token}`)
      continue
    }

    if (token.startsWith("<!--") || token.startsWith("<!")) {
      lines.push(`${indentUnit.repeat(depth)}${token}`)
      continue
    }

    if (token.startsWith("<")) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/)
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : ""
      const selfClosing =
        token.endsWith("/>") || VOID_HTML_TAGS.has(tagName)

      lines.push(`${indentUnit.repeat(depth)}${token}`)
      if (!selfClosing) {
        depth += 1
      }
      continue
    }

    lines.push(`${indentUnit.repeat(depth)}${token.replace(/\s+/g, " ")}`)
  }

  return lines.join("\n")
}

function minifyHtml(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .trim()
}

function formatCss(source: string, indentUnit: string): string {
  let out = ""
  let depth = 0
  let i = 0
  let inString: string | null = null
  let inComment = false

  const input = source.trim()
  while (i < input.length) {
    const ch = input[i]
    const next = input[i + 1]

    if (inComment) {
      out += ch
      if (ch === "*" && next === "/") {
        out += "/"
        i += 2
        inComment = false
        out += `\n${indentUnit.repeat(depth)}`
        continue
      }
      i += 1
      continue
    }

    if (inString) {
      out += ch
      if (ch === "\\" && i + 1 < input.length) {
        out += next
        i += 2
        continue
      }
      if (ch === inString) inString = null
      i += 1
      continue
    }

    if (ch === "/" && next === "*") {
      inComment = true
      if (out && !out.endsWith("\n")) out += "\n"
      out += `${indentUnit.repeat(depth)}/*`
      i += 2
      continue
    }

    if (ch === '"' || ch === "'") {
      inString = ch
      out += ch
      i += 1
      continue
    }

    if (ch === "{") {
      out = out.trimEnd() + " {\n"
      depth += 1
      out += indentUnit.repeat(depth)
      i += 1
      while (i < input.length && /\s/.test(input[i])) i += 1
      continue
    }

    if (ch === "}") {
      depth = Math.max(0, depth - 1)
      out = out.trimEnd() + `\n${indentUnit.repeat(depth)}}\n`
      if (depth === 0) out += "\n"
      else out += indentUnit.repeat(depth)
      i += 1
      while (i < input.length && /\s/.test(input[i])) i += 1
      continue
    }

    if (ch === ";") {
      out = out.trimEnd() + `;\n${indentUnit.repeat(depth)}`
      i += 1
      while (i < input.length && /\s/.test(input[i])) i += 1
      continue
    }

    if (ch === ":" && depth > 0) {
      out = out.trimEnd() + ": "
      i += 1
      while (i < input.length && /\s/.test(input[i])) i += 1
      continue
    }

    if (/\s/.test(ch)) {
      if (!out.endsWith(" ") && !out.endsWith("\n") && !out.endsWith(indentUnit)) {
        out += " "
      }
      i += 1
      continue
    }

    out += ch
    i += 1
  }

  return out.replace(/\n{3,}/g, "\n\n").trim()
}

function minifyCss(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim()
}

function formatJavaScript(source: string, indentUnit: string): string {
  let out = ""
  let depth = 0
  let parenDepth = 0
  let i = 0
  let inString: string | null = null
  let inLineComment = false
  let inBlockComment = false

  const input = source.trim()
  while (i < input.length) {
    const ch = input[i]
    const next = input[i + 1]

    if (inLineComment) {
      if (ch === "\n") {
        inLineComment = false
        out += `\n${indentUnit.repeat(depth)}`
      } else {
        out += ch
      }
      i += 1
      continue
    }

    if (inBlockComment) {
      out += ch
      if (ch === "*" && next === "/") {
        out += "/"
        i += 2
        inBlockComment = false
        out += `\n${indentUnit.repeat(depth)}`
        continue
      }
      i += 1
      continue
    }

    if (inString) {
      out += ch
      if (ch === "\\" && i + 1 < input.length) {
        out += next
        i += 2
        continue
      }
      if (ch === inString) inString = null
      i += 1
      continue
    }

    if (ch === "/" && next === "/") {
      inLineComment = true
      out += "//"
      i += 2
      continue
    }

    if (ch === "/" && next === "*") {
      inBlockComment = true
      out += "/*"
      i += 2
      continue
    }

    if (ch === '"' || ch === "'" || ch === "`") {
      inString = ch
      out += ch
      i += 1
      continue
    }

    if (ch === "(") {
      parenDepth += 1
      out += ch
      i += 1
      continue
    }

    if (ch === ")") {
      parenDepth = Math.max(0, parenDepth - 1)
      out += ch
      i += 1
      continue
    }

    if (ch === "{") {
      out = out.trimEnd() + " {\n"
      depth += 1
      out += indentUnit.repeat(depth)
      i += 1
      while (i < input.length && /[ \t\r\n]/.test(input[i])) i += 1
      continue
    }

    if (ch === "}") {
      depth = Math.max(0, depth - 1)
      out = out.trimEnd() + `\n${indentUnit.repeat(depth)}}`
      i += 1
      while (i < input.length && /[ \t\r\n]/.test(input[i])) i += 1
      const upcoming = input[i]
      if (upcoming && upcoming !== ";" && upcoming !== "," && upcoming !== ")" && upcoming !== "}") {
        out += `\n${indentUnit.repeat(depth)}`
      }
      continue
    }

    if (ch === ";" && parenDepth === 0) {
      out = out.trimEnd() + `;\n${indentUnit.repeat(depth)}`
      i += 1
      while (i < input.length && /[ \t\r\n]/.test(input[i])) i += 1
      continue
    }

    if (ch === "\n") {
      if (!out.endsWith("\n") && !out.endsWith(indentUnit)) {
        out = out.trimEnd() + `\n${indentUnit.repeat(depth)}`
      }
      i += 1
      while (i < input.length && /[ \t]/.test(input[i])) i += 1
      continue
    }

    if (ch === "\r") {
      i += 1
      continue
    }

    out += ch
    i += 1
  }

  return out
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function minifyJavaScript(source: string): string {
  let out = ""
  let i = 0
  let inString: string | null = null

  while (i < source.length) {
    const ch = source[i]
    const next = source[i + 1]

    if (inString) {
      out += ch
      if (ch === "\\" && i + 1 < source.length) {
        out += next
        i += 2
        continue
      }
      if (ch === inString) inString = null
      i += 1
      continue
    }

    if (ch === "/" && next === "/") {
      while (i < source.length && source[i] !== "\n") i += 1
      continue
    }

    if (ch === "/" && next === "*") {
      i += 2
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) {
        i += 1
      }
      i += 2
      continue
    }

    if (ch === '"' || ch === "'" || ch === "`") {
      inString = ch
      out += ch
      i += 1
      continue
    }

    if (/\s/.test(ch)) {
      const prevChar = out[out.length - 1] ?? ""
      let j = i + 1
      while (j < source.length && /\s/.test(source[j])) j += 1
      const nextChar = source[j] ?? ""
      if (/[a-zA-Z0-9_$]/.test(prevChar) && /[a-zA-Z0-9_$]/.test(nextChar)) {
        out += " "
      }
      i = j
      continue
    }

    out += ch
    i += 1
  }

  return out.trim()
}

/** Formatea código en JavaScript, HTML, CSS o JSON. */
export function formatCode(
  source: string,
  language: CodeLanguage,
  indentOption: IndentOption = "2"
): string {
  const indent = resolveIndent(indentOption)
  if (!source.trim()) return ""

  switch (language) {
    case "json": {
      const parsed = JSON.parse(source)
      return JSON.stringify(parsed, null, indent)
    }
    case "html":
      return formatHtml(source, indent)
    case "css":
      return formatCss(source, indent)
    case "javascript":
      return formatJavaScript(source, indent)
  }
}

/** Minifica código en JavaScript, HTML, CSS o JSON. */
export function minifyCode(source: string, language: CodeLanguage): string {
  if (!source.trim()) return ""

  switch (language) {
    case "json":
      return JSON.stringify(JSON.parse(source))
    case "html":
      return minifyHtml(source)
    case "css":
      return minifyCss(source)
    case "javascript":
      return minifyJavaScript(source)
  }
}
