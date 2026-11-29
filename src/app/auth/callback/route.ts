import { createServerClient } from "@supabase/ssr"
import type { EmailOtpType } from "@supabase/supabase-js"
import { NextResponse, type NextRequest } from "next/server"

import { safeRedirectPath } from "@/lib/auth/redirects"
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config"

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
])

function resolveRedirectOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https"
  if (forwardedHost && process.env.NODE_ENV !== "development") {
    return `${forwardedProto}://${forwardedHost}`
  }
  return request.nextUrl.origin
}

function isPkceVerifierError(message: string) {
  const normalized = message.toLowerCase()
  return (
    normalized.includes("code verifier") ||
    normalized.includes("code_verifier") ||
    normalized.includes("pkce")
  )
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const origin = resolveRedirectOrigin(request)

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/login?setup=supabase", origin))
  }

  const supabaseError = searchParams.get("error_code") ?? searchParams.get("error")
  if (supabaseError) {
    console.error("[OMNIFY auth callback query error]", supabaseError)
    return NextResponse.redirect(
      new URL(
        supabaseError.toLowerCase().includes("expired")
          ? "/login?error=otp-expired"
          : "/login?error=auth-callback",
        origin
      )
    )
  }

  const code = searchParams.get("code")
  const tokenHash = searchParams.get("token_hash")
  const rawType = searchParams.get("type")
  const otpType =
    rawType && VALID_OTP_TYPES.has(rawType as EmailOtpType)
      ? (rawType as EmailOtpType)
      : null

  if (!code && !(tokenHash && otpType)) {
    return NextResponse.redirect(new URL("/login?error=auth-callback", origin))
  }

  const destination = safeRedirectPath(
    searchParams.get("next"),
    otpType === "recovery" ? "/reset-password" : "/dashboard"
  )
  const response = NextResponse.redirect(new URL(destination, origin))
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

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return response

    console.error("[OMNIFY auth callback code]", error.message)
    // Si el enlace se abrió en otro navegador/incógnito sin la cookie PKCE,
    // Supabase ya verificó el correo antes de redirigir con ?code=.
    if (isPkceVerifierError(error.message)) {
      return NextResponse.redirect(new URL("/login?confirmed=1", origin))
    }
  } else if (tokenHash && otpType) {
    const { error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    })
    if (!error) return response
    console.error("[OMNIFY auth callback otp]", error.message)
  }

  return NextResponse.redirect(new URL("/login?error=auth-callback", origin))
}
