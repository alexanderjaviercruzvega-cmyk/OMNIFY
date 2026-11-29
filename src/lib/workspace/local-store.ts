"use client"

/**
 * Almacenamiento local aislado por usuario (userId).
 * Se usa únicamente cuando las tablas SQL de Supabase todavía no se han creado.
 */
export function readUserLocalData<T>(
  userId: string,
  namespace: string,
  fallback: T
): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(
      `omnify.workspace.${userId}.${namespace}.v1`
    )
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeUserLocalData<T>(
  userId: string,
  namespace: string,
  value: T
): boolean {
  if (typeof window === "undefined") return false
  try {
    window.localStorage.setItem(
      `omnify.workspace.${userId}.${namespace}.v1`,
      JSON.stringify(value)
    )
    return true
  } catch {
    return false
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const index = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  )
  const val = bytes / 1024 ** index
  return `${val >= 10 || index === 0 ? Math.round(val) : val.toFixed(1)} ${units[index]}`
}
