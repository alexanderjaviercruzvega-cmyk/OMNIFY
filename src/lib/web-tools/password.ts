export interface PasswordOptions {
  length: number
  uppercase: boolean
  lowercase: boolean
  numbers: boolean
  symbols: boolean
  excludeAmbiguous: boolean
}

export interface PasswordStrength {
  label: "Débil" | "Media" | "Fuerte" | "Muy fuerte"
  score: number
  entropyBits: number
  colorClass: string
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const LOWER = "abcdefghijklmnopqrstuvwxyz"
const NUMBERS = "0123456789"
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/"
const AMBIGUOUS = /[O0Il1]/g

function cleanSet(chars: string, excludeAmbiguous: boolean) {
  return excludeAmbiguous ? chars.replace(AMBIGUOUS, "") : chars
}

/** Entero aleatorio uniforme en [0, max) usando crypto.getRandomValues. */
function secureRandomInt(max: number): number {
  if (max <= 1) return 0
  const maxUint32 = 0xffffffff
  const limit = maxUint32 - (maxUint32 % max)
  const buffer = new Uint32Array(1)

  while (true) {
    crypto.getRandomValues(buffer)
    if (buffer[0] < limit) {
      return buffer[0] % max
    }
  }
}

export function getActiveCharacterSets(options: PasswordOptions): string[] {
  const sets: string[] = []
  if (options.uppercase) sets.push(cleanSet(UPPER, options.excludeAmbiguous))
  if (options.lowercase) sets.push(cleanSet(LOWER, options.excludeAmbiguous))
  if (options.numbers) sets.push(cleanSet(NUMBERS, options.excludeAmbiguous))
  if (options.symbols) sets.push(SYMBOLS)
  return sets.filter((set) => set.length > 0)
}

/** Genera una contraseña criptográficamente segura garantizando cada tipo activo. */
export function generateSecurePassword(options: PasswordOptions): string {
  const sets = getActiveCharacterSets(options)
  if (sets.length === 0) return ""

  const pool = sets.join("")
  const length = Math.max(sets.length, Math.min(64, Math.floor(options.length)))
  const chars: string[] = []

  // Garantiza al menos un carácter de cada conjunto activado.
  for (const set of sets) {
    chars.push(set[secureRandomInt(set.length)])
  }

  for (let i = chars.length; i < length; i += 1) {
    chars.push(pool[secureRandomInt(pool.length)])
  }

  // Fisher-Yates criptográfico.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }

  return chars.join("")
}

/** Calcula la entropía real en bits y clasifica la fortaleza. */
export function evaluatePasswordStrength(
  options: PasswordOptions
): PasswordStrength {
  const sets = getActiveCharacterSets(options)
  const poolSize = sets.reduce((sum, set) => sum + set.length, 0)
  if (poolSize === 0 || options.length <= 0) {
    return {
      label: "Débil",
      score: 0,
      entropyBits: 0,
      colorClass: "bg-destructive",
    }
  }

  const entropyBits = Math.round(options.length * Math.log2(poolSize))

  if (entropyBits < 45) {
    return {
      label: "Débil",
      score: 25,
      entropyBits,
      colorClass: "bg-destructive",
    }
  }
  if (entropyBits < 65) {
    return {
      label: "Media",
      score: 55,
      entropyBits,
      colorClass: "bg-amber-500",
    }
  }
  if (entropyBits < 90) {
    return {
      label: "Fuerte",
      score: 80,
      entropyBits,
      colorClass: "bg-brand-blue",
    }
  }
  return {
    label: "Muy fuerte",
    score: 100,
    entropyBits,
    colorClass: "bg-emerald-500",
  }
}
