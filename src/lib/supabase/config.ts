function parseSupabaseOrigin(rawUrl: string | undefined): string | null {
  const value = rawUrl?.trim()
  if (!value) return null

  try {
    const parsed = new URL(value)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null
    }
    return parsed.origin
  } catch {
    return null
  }
}

export function isSupabaseConfigured() {
  const origin = parseSupabaseOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL)
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  return Boolean(origin && anonKey)
}

export function getSupabaseConfig() {
  const url = parseSupabaseOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL)
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!url || !anonKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY."
    )
  }

  return { url, anonKey }
}
