export type HarmonyMode =
  | "analogous"
  | "complementary"
  | "triadic"
  | "monochromatic"
  | "split"
  | "random"

export interface RgbColor {
  r: number
  g: number
  b: number
}

export interface HslColor {
  h: number
  s: number
  l: number
}

export function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, "")
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split("")
      .map((ch) => ch + ch)
      .join("")
    return `#${expanded.toLowerCase()}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`
  }
  return null
}

export function hexToRgb(hex: string): RgbColor {
  const normalized = normalizeHex(hex) ?? "#8b5cf6"
  const value = Number.parseInt(normalized.slice(1), 16)
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  }
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("")}`
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const delta = max - min

  if (delta === 0) {
    return { h: 0, s: 0, l: Math.round(l * 100) }
  }

  const s =
    l > 0.5 ? delta / (2 - max - min) : delta / (max + min)

  let h = 0
  if (max === rn) h = ((gn - bn) / delta + (gn < bn ? 6 : 0)) / 6
  else if (max === gn) h = ((bn - rn) / delta + 2) / 6
  else h = ((rn - gn) / delta + 4) / 6

  return {
    h: Math.round(h * 360) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hn = (((h % 360) + 360) % 360) / 360
  const sn = Math.max(0, Math.min(100, s)) / 100
  const ln = Math.max(0, Math.min(100, l)) / 100

  if (sn === 0) {
    const v = Math.round(ln * 255)
    return { r: v, g: v, b: v }
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  }
}

export function hslToHex(hsl: HslColor): string {
  return rgbToHex(hslToRgb(hsl))
}

function relativeLuminance({ r, g, b }: RgbColor): number {
  const linearize = (channel: number) => {
    const srgb = channel / 255
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

/** Relación de contraste WCAG 2.1 entre dos colores HEX (1 a 21). */
export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexToRgb(hexA))
  const l2 = relativeLuminance(hexToRgb(hexB))
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100
}

export function getBestTextColor(backgroundHex: string): "#0b0e20" | "#ffffff" {
  const darkContrast = contrastRatio(backgroundHex, "#0b0e20")
  const lightContrast = contrastRatio(backgroundHex, "#ffffff")
  return lightContrast >= darkContrast ? "#ffffff" : "#0b0e20"
}

export function formatRgbString(hex: string): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${r}, ${g}, ${b})`
}

export function formatHslString(hex: string): string {
  const { h, s, l } = rgbToHsl(hexToRgb(hex))
  return `hsl(${h}deg, ${s}%, ${l}%)`
}

/** Genera 5 colores armónicos a partir de un color base y modo de armonía. */
export function generateHarmonyPalette(
  baseHex: string,
  mode: HarmonyMode
): string[] {
  const normalized = normalizeHex(baseHex) ?? "#8b5cf6"
  const base = rgbToHsl(hexToRgb(normalized))
  const clampL = (v: number) => Math.max(12, Math.min(88, v))
  const clampS = (v: number) => Math.max(25, Math.min(95, v))

  switch (mode) {
    case "analogous":
      return [-36, -18, 0, 18, 36].map((offset, idx) =>
        hslToHex({
          h: base.h + offset,
          s: clampS(base.s + (idx % 2 === 0 ? -4 : 6)),
          l: clampL(base.l + (idx - 2) * 5),
        })
      )

    case "complementary":
      return [
        hslToHex({ h: base.h, s: clampS(base.s - 10), l: clampL(base.l - 18) }),
        hslToHex({ h: base.h, s: base.s, l: base.l }),
        hslToHex({ h: base.h, s: clampS(base.s - 12), l: clampL(base.l + 18) }),
        hslToHex({ h: base.h + 180, s: base.s, l: base.l }),
        hslToHex({ h: base.h + 180, s: clampS(base.s - 8), l: clampL(base.l - 16) }),
      ]

    case "triadic":
      return [
        hslToHex({ h: base.h, s: base.s, l: clampL(base.l - 12) }),
        hslToHex({ h: base.h, s: base.s, l: base.l }),
        hslToHex({ h: base.h + 120, s: clampS(base.s - 5), l: base.l }),
        hslToHex({ h: base.h + 240, s: clampS(base.s - 5), l: base.l }),
        hslToHex({ h: base.h + 240, s: clampS(base.s - 12), l: clampL(base.l + 16) }),
      ]

    case "monochromatic":
      return [20, 35, 52, 68, 82].map((lightness, idx) =>
        hslToHex({
          h: base.h,
          s: clampS(base.s - (idx - 2) * 5),
          l: lightness,
        })
      )

    case "split":
      return [
        hslToHex({ h: base.h, s: base.s, l: base.l }),
        hslToHex({ h: base.h, s: clampS(base.s - 14), l: clampL(base.l + 18) }),
        hslToHex({ h: base.h + 150, s: base.s, l: base.l }),
        hslToHex({ h: base.h + 210, s: base.s, l: base.l }),
        hslToHex({ h: base.h + 210, s: clampS(base.s - 10), l: clampL(base.l - 16) }),
      ]

    case "random": {
      const seedHue = Math.floor(Math.random() * 360)
      const step = 28 + Math.floor(Math.random() * 35)
      return Array.from({ length: 5 }, (_, idx) =>
        hslToHex({
          h: seedHue + idx * step,
          s: 62 + ((idx * 13) % 28),
          l: clampL(36 + idx * 9),
        })
      )
    }
  }
}

export function exportPaletteAsCss(colors: string[]): string {
  const vars = colors
    .map((hex, index) => `  --palette-${index + 1}: ${hex};`)
    .join("\n")
  return `:root {\n${vars}\n}`
}

export function exportPaletteAsTailwind(colors: string[]): string {
  const vars = colors
    .map((hex, index) => `  --color-brand-${index + 1}: ${hex};`)
    .join("\n")
  return `@theme {\n${vars}\n}`
}
