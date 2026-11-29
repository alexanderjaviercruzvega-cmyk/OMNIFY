"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { verifyHumanCheck } from "@/lib/auth/human-check"
import { safeRedirectPath } from "@/lib/auth/redirects"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export interface AuthActionState {
  error?: string
  success?: string
  values?: {
    name?: string
    email?: string
  }
}

function readField(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

function explainAuthError(error: unknown) {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "object" &&
          error !== null &&
          "message" in error &&
          typeof (error as { message?: unknown }).message === "string"
        ? (error as { message: string }).message
        : ""
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code.toLowerCase()
      : ""

  if (rawMessage || code) {
    console.error("[OMNIFY auth]", { code, message: rawMessage })
  }

  const normalized = rawMessage.toLowerCase()
  if (
    normalized.includes("fetch failed") ||
    normalized.includes("enotfound") ||
    normalized.includes("failed to fetch") ||
    normalized.includes("network")
  ) {
    return "No se pudo conectar con Supabase. Verifica que NEXT_PUBLIC_SUPABASE_URL sea válida y esté bien escrita."
  }
  if (
    normalized.includes("invalid api key") ||
    normalized.includes("apikey") ||
    normalized.includes("no api key")
  ) {
    return "La clave de Supabase (NEXT_PUBLIC_SUPABASE_ANON_KEY) no es válida."
  }
  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    normalized.includes("rate limit") ||
    normalized.includes("too many requests") ||
    normalized.includes("security purposes")
  ) {
    return "Demasiados intentos en poco tiempo. Espera unos minutos antes de volver a intentarlo."
  }
  if (
    code === "email_address_invalid" ||
    normalized.includes("invalid email") ||
    normalized.includes("unable to validate email")
  ) {
    return "El correo electrónico no tiene un formato válido o no está permitido."
  }
  if (
    code === "signup_disabled" ||
    code === "email_provider_disabled" ||
    normalized.includes("signups not allowed")
  ) {
    return "El registro con correo está deshabilitado en la configuración de Supabase."
  }
  if (
    normalized.includes("error sending confirmation") ||
    normalized.includes("error sending recovery") ||
    normalized.includes("sending mail") ||
    normalized.includes("smtp")
  ) {
    return "No se pudo enviar el correo desde Supabase. Revisa la configuración de correo y las Redirect URLs."
  }
  if (normalized.includes("invalid login credentials")) {
    return "El correo o la contraseña no son correctos."
  }
  if (normalized.includes("email not confirmed")) {
    return "Confirma tu correo electrónico antes de iniciar sesión."
  }
  if (
    code === "user_already_exists" ||
    normalized.includes("already registered")
  ) {
    return "Ya existe una cuenta con ese correo electrónico."
  }
  if (
    code === "same_password" ||
    normalized.includes("different from the old password")
  ) {
    return "La nueva contraseña debe ser diferente a la anterior."
  }
  if (
    code === "weak_password" ||
    (normalized.includes("password") && normalized.includes("least"))
  ) {
    return "La contraseña no cumple los requisitos de seguridad."
  }
  const detail = (code || rawMessage).trim().slice(0, 120)
  return detail
    ? `No se pudo completar la solicitud (${detail}).`
    : "No se pudo completar la solicitud. Inténtalo de nuevo."
}

async function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL
  if (configuredUrl) return configuredUrl.replace(/\/$/, "")

  const requestHeaders = await headers()
  return requestHeaders.get("origin") ?? "http://localhost:3000"
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase todavía no está configurado. Añade sus variables de entorno y reinicia el servidor.",
    }
  }

  const email = readField(formData, "email").trim()
  const password = readField(formData, "password")
  if (!email || !password) {
    return { error: "Escribe tu correo y contraseña.", values: { email } }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) return { error: explainAuthError(error), values: { email } }
  } catch (error) {
    return { error: explainAuthError(error), values: { email } }
  }

  revalidatePath("/", "layout")
  redirect(safeRedirectPath(formData.get("next")))
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase todavía no está configurado. Añade sus variables de entorno y reinicia el servidor.",
    }
  }

  const name = readField(formData, "name").trim()
  const email = readField(formData, "email").trim()
  const password = readField(formData, "password")
  const values = { name, email }
  if (!name || !email || !password) {
    return { error: "Completa todos los campos.", values }
  }
  if (password.length < 8) {
    return {
      error: "La contraseña debe tener al menos 8 caracteres.",
      values,
    }
  }

  const humanCheck = verifyHumanCheck({
    confirmed: readField(formData, "humanConfirmed"),
    honeypot: readField(formData, "website"),
    token: readField(formData, "humanToken"),
  })
  if (!humanCheck.ok) {
    return { error: humanCheck.error, values }
  }

  let hasSession = false
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${await getSiteUrl()}/auth/callback?next=/dashboard`,
        data: { full_name: name },
      },
    })
    if (error) return { error: explainAuthError(error), values }
    hasSession = Boolean(data.session)
  } catch (error) {
    return { error: explainAuthError(error), values }
  }

  if (hasSession) {
    revalidatePath("/", "layout")
    redirect("/dashboard")
  }

  return {
    success:
      "Cuenta creada. Revisa tu correo y abre el enlace de confirmación para entrar automáticamente a tu cuenta.",
  }
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase todavía no está configurado. Añade sus variables de entorno y reinicia el servidor.",
    }
  }

  const email = readField(formData, "email").trim()
  if (!email) return { error: "Escribe el correo asociado a tu cuenta." }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${await getSiteUrl()}/auth/callback?next=/reset-password`,
    })
    if (error) return { error: explainAuthError(error), values: { email } }
  } catch (error) {
    return { error: explainAuthError(error), values: { email } }
  }

  return {
    success:
      "Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.",
  }
}

export async function updatePasswordAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase todavía no está configurado. Añade sus variables de entorno y reinicia el servidor.",
    }
  }

  const password = readField(formData, "password")
  const confirmation = readField(formData, "confirmation")
  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres." }
  }
  if (password !== confirmation) {
    return { error: "Las contraseñas no coinciden." }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return { error: explainAuthError(error) }
  } catch (error) {
    return { error: explainAuthError(error) }
  }

  revalidatePath("/", "layout")
  return { success: "Tu contraseña se actualizó correctamente." }
}

export async function updateProfileAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase todavía no está configurado. Añade sus variables de entorno y reinicia el servidor.",
    }
  }

  const name = readField(formData, "name").trim()
  if (name.length < 2) {
    return {
      error: "El nombre debe tener al menos 2 caracteres.",
      values: { name },
    }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) redirect("/login")

  try {
    const { error } = await supabase.auth.updateUser({
      data: { full_name: name },
    })
    if (error) return { error: explainAuthError(error), values: { name } }
  } catch (error) {
    return { error: explainAuthError(error), values: { name } }
  }

  revalidatePath("/", "layout")
  return { success: "Tu perfil se actualizó correctamente." }
}

export async function resendConfirmationAction(
  email: string
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase todavía no está configurado. Añade sus variables de entorno y reinicia el servidor.",
    }
  }

  const cleanEmail = email.trim()
  if (!cleanEmail) {
    return { error: "Escribe tu correo electrónico para reenviar el enlace." }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: `${await getSiteUrl()}/auth/callback?next=/dashboard`,
      },
    })
    if (error) return { error: explainAuthError(error) }
  } catch (error) {
    return { error: explainAuthError(error) }
  }

  return {
    success:
      "Te enviamos un nuevo enlace de confirmación. Ábrelo desde este mismo navegador para entrar automáticamente.",
  }
}

export async function signOutAction() {
  if (!isSupabaseConfigured()) redirect("/login?setup=supabase")

  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: "local" })
  if (error) redirect("/profile?error=signout")
  revalidatePath("/", "layout")
  redirect("/login")
}
