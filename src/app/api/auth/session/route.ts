import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config"

/**
 * Establece las cookies de sesión en servidor cuando Supabase redirige
 * usando tokens en el fragmento hash (#access_token=...&refresh_token=...).
 */
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  let body: { access_token?: unknown; refresh_token?: unknown }
  try {
    body = (await request.json()) as {
      access_token?: unknown
      refresh_token?: unknown
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  if (
    typeof body.access_token !== "string" ||
    typeof body.refresh_token !== "string" ||
    !body.access_token ||
    !body.refresh_token
  ) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const response = NextResponse.json({ ok: true })
  const { url, anonKey } = getSupabaseConfig()

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const { error } = await supabase.auth.setSession({
    access_token: body.access_token,
    refresh_token: body.refresh_token,
  })

  if (error) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  return response
}
