export type AngleMode = "deg" | "rad"

interface Token {
  type: "number" | "op" | "func" | "lparen" | "rparen" | "const" | "postfix"
  value: string
}

const FUNCTIONS = new Set(["sin", "cos", "tan", "log", "ln", "sqrt", "abs"])
const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new Error("El factorial solo aplica a enteros positivos.")
  }
  if (n > 170) throw new Error("El resultado supera el límite numérico.")
  let acc = 1
  for (let i = 2; i <= n; i += 1) acc *= i
  return acc
}

function tokenize(raw: string): Token[] {
  const input = raw
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll("π", "pi")
    .replaceAll("√", "sqrt")
    .replaceAll(",", ".")
    .trim()

  const tokens: Token[] = []
  let i = 0

  while (i < input.length) {
    const ch = input[i]
    if (/\s/.test(ch)) {
      i += 1
      continue
    }

    if (/[0-9.]/.test(ch)) {
      let num = ""
      let dots = 0
      while (i < input.length && /[0-9.]/.test(input[i])) {
        if (input[i] === ".") dots += 1
        if (dots > 1) throw new Error("Número decimal no válido.")
        num += input[i]
        i += 1
      }
      if (num === ".") throw new Error("Número no válido.")
      tokens.push({ type: "number", value: num })
      continue
    }

    if (/[a-zA-Z]/.test(ch)) {
      let word = ""
      while (i < input.length && /[a-zA-Z]/.test(input[i])) {
        word += input[i]
        i += 1
      }
      const lower = word.toLowerCase()
      if (FUNCTIONS.has(lower)) {
        tokens.push({ type: "func", value: lower })
      } else if (lower in CONSTANTS) {
        tokens.push({ type: "const", value: lower })
      } else {
        throw new Error(`Función o símbolo desconocido: ${word}`)
      }
      continue
    }

    if (ch === "(") {
      tokens.push({ type: "lparen", value: ch })
      i += 1
      continue
    }
    if (ch === ")") {
      tokens.push({ type: "rparen", value: ch })
      i += 1
      continue
    }
    if (ch === "!" || ch === "%") {
      tokens.push({ type: "postfix", value: ch })
      i += 1
      continue
    }
    if ("+-*/^".includes(ch)) {
      tokens.push({ type: "op", value: ch })
      i += 1
      continue
    }

    throw new Error(`Carácter no válido: ${ch}`)
  }

  // Inserta multiplicación implícita: 2(3), 2pi, (2)(3), 3sin(30), etc.
  const expanded: Token[] = []
  for (let idx = 0; idx < tokens.length; idx += 1) {
    const current = tokens[idx]
    const prev = expanded[expanded.length - 1]
    if (prev) {
      const prevEndsValue =
        prev.type === "number" ||
        prev.type === "const" ||
        prev.type === "rparen" ||
        prev.type === "postfix"
      const currentStartsValue =
        current.type === "lparen" ||
        current.type === "const" ||
        current.type === "func" ||
        (current.type === "number" &&
          (prev.type === "rparen" ||
            prev.type === "const" ||
            prev.type === "postfix"))

      if (prevEndsValue && currentStartsValue) {
        expanded.push({ type: "op", value: "*" })
      }
    }
    expanded.push(current)
  }

  return expanded
}

/** Evalúa una expresión matemática de forma segura sin usar eval. */
export function evaluateExpression(
  expression: string,
  angleMode: AngleMode = "deg"
): number {
  const tokens = tokenize(expression)
  if (tokens.length === 0) throw new Error("Escribe una expresión para calcular.")

  let pos = 0

  function peek(): Token | undefined {
    return tokens[pos]
  }

  function consume(): Token {
    const token = tokens[pos]
    pos += 1
    return token
  }

  function toRadians(value: number) {
    return angleMode === "deg" ? (value * Math.PI) / 180 : value
  }

  function parseAddSub(): number {
    let left = parseMulDiv()
    while (
      peek()?.type === "op" &&
      (peek()?.value === "+" || peek()?.value === "-")
    ) {
      const op = consume().value
      const right = parseMulDiv()
      left = op === "+" ? left + right : left - right
    }
    return left
  }

  function parseMulDiv(): number {
    let left = parsePower()
    while (
      peek()?.type === "op" &&
      (peek()?.value === "*" || peek()?.value === "/")
    ) {
      const op = consume().value
      const right = parsePower()
      if (op === "/") {
        if (right === 0) throw new Error("No se puede dividir entre cero.")
        left = left / right
      } else {
        left = left * right
      }
    }
    return left
  }

  function parsePower(): number {
    const base = parseUnary()
    if (peek()?.type === "op" && peek()?.value === "^") {
      consume()
      const exponent = parsePower()
      return Math.pow(base, exponent)
    }
    return base
  }

  function parseUnary(): number {
    if (peek()?.type === "op" && peek()?.value === "+") {
      consume()
      return parseUnary()
    }
    if (peek()?.type === "op" && peek()?.value === "-") {
      consume()
      return -parseUnary()
    }
    return parsePostfix()
  }

  function parsePostfix(): number {
    let value = parsePrimary()
    while (peek()?.type === "postfix") {
      const op = consume().value
      if (op === "%") value = value / 100
      if (op === "!") value = factorial(value)
    }
    return value
  }

  function parsePrimary(): number {
    const token = peek()
    if (!token) throw new Error("Expresión incompleta.")

    if (token.type === "number") {
      consume()
      return Number.parseFloat(token.value)
    }

    if (token.type === "const") {
      consume()
      return CONSTANTS[token.value]
    }

    if (token.type === "func") {
      consume()
      let arg: number
      if (peek()?.type === "lparen") {
        consume()
        arg = parseAddSub()
        if (peek()?.type !== "rparen") {
          throw new Error("Falta cerrar un paréntesis.")
        }
        consume()
      } else {
        arg = parseUnary()
      }

      switch (token.value) {
        case "sin":
          return Math.sin(toRadians(arg))
        case "cos":
          return Math.cos(toRadians(arg))
        case "tan": {
          const rad = toRadians(arg)
          if (Math.abs(Math.cos(rad)) < 1e-12) {
            throw new Error("Tangente indefinida en ese ángulo.")
          }
          return Math.tan(rad)
        }
        case "log":
          if (arg <= 0) throw new Error("log requiere un número mayor que 0.")
          return Math.log10(arg)
        case "ln":
          if (arg <= 0) throw new Error("ln requiere un número mayor que 0.")
          return Math.log(arg)
        case "sqrt":
          if (arg < 0) throw new Error("Raíz cuadrada de número negativo.")
          return Math.sqrt(arg)
        case "abs":
          return Math.abs(arg)
        default:
          throw new Error(`Función no soportada: ${token.value}`)
      }
    }

    if (token.type === "lparen") {
      consume()
      const value = parseAddSub()
      if (peek()?.type !== "rparen") {
        throw new Error("Falta cerrar un paréntesis.")
      }
      consume()
      return value
    }

    throw new Error("Expresión no válida.")
  }

  const result = parseAddSub()
  if (pos < tokens.length) {
    throw new Error("Expresión no válida.")
  }
  if (!Number.isFinite(result)) {
    throw new Error("Resultado fuera de rango.")
  }

  // Elimina ruido de punto flotante mínimo (ej. sin(180°) = 1.22e-16 -> 0).
  return Math.abs(result) < 1e-12 ? 0 : Number(result.toPrecision(12))
}

/** Formatea un número para mostrarlo sin notación científica innecesaria. */
export function formatCalculatorNumber(value: number): string {
  if (!Number.isFinite(value)) return "Error"
  if (value === 0) return "0"
  const abs = Math.abs(value)
  if (abs >= 1e12 || abs < 1e-7) {
    return value.toExponential(6).replace(/\.?0+e/, "e")
  }
  return Number(value.toPrecision(12)).toString()
}
