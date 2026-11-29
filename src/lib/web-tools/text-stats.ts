export interface WordFrequency {
  word: string
  count: number
  percentage: number
}

export interface TextStats {
  words: number
  characters: number
  charactersNoSpaces: number
  sentences: number
  paragraphs: number
  lines: number
  readingMinutes: number
  speakingMinutes: number
  topWords: WordFrequency[]
}

const STOP_WORDS = new Set([
  "de",
  "la",
  "que",
  "el",
  "en",
  "y",
  "a",
  "los",
  "del",
  "se",
  "las",
  "por",
  "un",
  "para",
  "con",
  "no",
  "una",
  "su",
  "al",
  "lo",
  "como",
  "más",
  "pero",
  "sus",
  "le",
  "ya",
  "o",
  "es",
  "the",
  "and",
  "of",
  "to",
  "in",
  "is",
  "for",
  "on",
  "with",
])

/** Calcula métricas completas de texto y frecuencia de palabras. */
export function analyzeText(
  text: string,
  ignoreStopWords = true
): TextStats {
  const trimmed = text.trim()
  const rawWords = trimmed ? trimmed.match(/[\p{L}\p{N}'-]+/gu) ?? [] : []
  const words = rawWords.length
  const characters = text.length
  const charactersNoSpaces = text.replace(/\s/g, "").length

  const sentences = trimmed
    ? trimmed
        .split(/[.!?…]+(?:\s+|$)/)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0

  const paragraphs = trimmed
    ? trimmed
        .split(/\n\s*\n+/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0

  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length

  const readingMinutes = words / 200
  const speakingMinutes = words / 130

  const counts = new Map<string, number>()
  for (const token of rawWords) {
    const normalized = token.toLowerCase()
    if (normalized.length < 2) continue
    if (ignoreStopWords && STOP_WORDS.has(normalized)) continue
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1)
  }

  const topWords: WordFrequency[] = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([word, count]) => ({
      word,
      count,
      percentage: words > 0 ? Math.round((count / words) * 1000) / 10 : 0,
    }))

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingMinutes,
    speakingMinutes,
    topWords,
  }
}

export function formatReadingDuration(minutes: number): string {
  if (minutes <= 0) return "0 s"
  const totalSeconds = Math.max(1, Math.round(minutes * 60))
  if (totalSeconds < 60) return `${totalSeconds} s`
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return secs === 0 ? `${mins} min` : `${mins} min ${secs} s`
}

export function normalizeSpaces(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function toTitleCase(text: string): string {
  return text.replace(
    /\p{L}[\p{L}\p{N}'-]*/gu,
    (word) => word[0].toUpperCase() + word.slice(1).toLowerCase()
  )
}
