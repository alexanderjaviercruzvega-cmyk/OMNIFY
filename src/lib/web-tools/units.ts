export type UnitCategoryId =
  | "length"
  | "mass"
  | "temperature"
  | "data"
  | "time"
  | "speed"
  | "area"

export interface UnitDefinition {
  id: string
  name: string
  symbol: string
  toBase: (value: number) => number
  fromBase: (value: number) => number
}

export interface UnitCategory {
  id: UnitCategoryId
  name: string
  defaultFrom: string
  defaultTo: string
  units: UnitDefinition[]
}

function linearUnit(
  id: string,
  name: string,
  symbol: string,
  factorToBase: number
): UnitDefinition {
  return {
    id,
    name,
    symbol,
    toBase: (value) => value * factorToBase,
    fromBase: (value) => value / factorToBase,
  }
}

export const unitCategories: UnitCategory[] = [
  {
    id: "length",
    name: "Longitud",
    defaultFrom: "m",
    defaultTo: "ft",
    units: [
      linearUnit("mm", "Milímetros", "mm", 0.001),
      linearUnit("cm", "Centímetros", "cm", 0.01),
      linearUnit("m", "Metros", "m", 1),
      linearUnit("km", "Kilómetros", "km", 1000),
      linearUnit("in", "Pulgadas", "in", 0.0254),
      linearUnit("ft", "Pies", "ft", 0.3048),
      linearUnit("yd", "Yardas", "yd", 0.9144),
      linearUnit("mi", "Millas", "mi", 1609.344),
    ],
  },
  {
    id: "mass",
    name: "Masa",
    defaultFrom: "kg",
    defaultTo: "lb",
    units: [
      linearUnit("mg", "Miligramos", "mg", 0.000001),
      linearUnit("g", "Gramos", "g", 0.001),
      linearUnit("kg", "Kilogramos", "kg", 1),
      linearUnit("t", "Toneladas", "t", 1000),
      linearUnit("oz", "Onzas", "oz", 0.028349523125),
      linearUnit("lb", "Libras", "lb", 0.45359237),
    ],
  },
  {
    id: "temperature",
    name: "Temperatura",
    defaultFrom: "c",
    defaultTo: "f",
    units: [
      {
        id: "c",
        name: "Celsius",
        symbol: "°C",
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        id: "f",
        name: "Fahrenheit",
        symbol: "°F",
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      {
        id: "k",
        name: "Kelvin",
        symbol: "K",
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
    ],
  },
  {
    id: "data",
    name: "Datos",
    defaultFrom: "mb",
    defaultTo: "gb",
    units: [
      linearUnit("b", "Bytes", "B", 1),
      linearUnit("kb", "Kilobytes (SI)", "KB", 1e3),
      linearUnit("mb", "Megabytes (SI)", "MB", 1e6),
      linearUnit("gb", "Gigabytes (SI)", "GB", 1e9),
      linearUnit("tb", "Terabytes (SI)", "TB", 1e12),
      linearUnit("kib", "Kibibytes", "KiB", 1024),
      linearUnit("mib", "Mebibytes", "MiB", 1024 ** 2),
      linearUnit("gib", "Gibibytes", "GiB", 1024 ** 3),
    ],
  },
  {
    id: "time",
    name: "Tiempo",
    defaultFrom: "min",
    defaultTo: "h",
    units: [
      linearUnit("ms", "Milisegundos", "ms", 0.001),
      linearUnit("s", "Segundos", "s", 1),
      linearUnit("min", "Minutos", "min", 60),
      linearUnit("h", "Horas", "h", 3600),
      linearUnit("d", "Días", "d", 86400),
      linearUnit("wk", "Semanas", "sem", 604800),
    ],
  },
  {
    id: "speed",
    name: "Velocidad",
    defaultFrom: "kmh",
    defaultTo: "mph",
    units: [
      linearUnit("ms", "Metros por segundo", "m/s", 1),
      linearUnit("kmh", "Kilómetros por hora", "km/h", 1 / 3.6),
      linearUnit("mph", "Millas por hora", "mph", 0.44704),
      linearUnit("kn", "Nudos", "kn", 1852 / 3600),
    ],
  },
  {
    id: "area",
    name: "Área",
    defaultFrom: "m2",
    defaultTo: "ft2",
    units: [
      linearUnit("cm2", "Centímetros cuadrados", "cm²", 0.0001),
      linearUnit("m2", "Metros cuadrados", "m²", 1),
      linearUnit("ha", "Hectáreas", "ha", 10000),
      linearUnit("km2", "Kilómetros cuadrados", "km²", 1_000_000),
      linearUnit("ft2", "Pies cuadrados", "ft²", 0.09290304),
      linearUnit("ac", "Acres", "ac", 4046.8564224),
    ],
  },
]

export function getUnitCategory(id: UnitCategoryId): UnitCategory {
  return unitCategories.find((item) => item.id === id) ?? unitCategories[0]
}

export function convertUnitValue(
  value: number,
  from: UnitDefinition,
  to: UnitDefinition
): number {
  const baseValue = from.toBase(value)
  return to.fromBase(baseValue)
}

export function formatUnitValue(value: number): string {
  if (!Number.isFinite(value)) return "—"
  if (Math.abs(value) < 1e-12) return "0"
  const abs = Math.abs(value)
  if (abs >= 1e10 || abs < 1e-5) {
    return value.toExponential(5).replace(/\.?0+e/, "e")
  }
  return new Intl.NumberFormat("es-MX", {
    maximumFractionDigits: 6,
  }).format(Number(value.toPrecision(10)))
}
