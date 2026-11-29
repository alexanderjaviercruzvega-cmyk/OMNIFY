"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { safeRedirectPath } from "@/lib/auth/redirects"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

export interface AuthActionState {
  error?: string
  success?: string
}

function readField(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

function explainAuthError(message: string) {
  const normalized = message.toLowerCase()
  if (normalized.includes("invalid login credentials")) {
    return "El correo o la contraseña no son correctos."
  }
  if (normalized.includes("email not confirmed")) {
    return "Confirma tu correo electrónico antes de iniciar sesión."
  }
  if (normalized.includes("already registered")) {
    return "Ya existe una cuenta con ese correo electrónico."
  }
  if (normalized.includes("password") && normalized.includes("least")) {
    return "La contraseña no cumple los requisitos de seguridad."
  }
  return "No se pudo completar la solicitud. Inténtalo de nuevo."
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
    return { error: "Escribe tu correo y contraseña." }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: explainAuthError(error.message) }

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
  if (!name || !email || !password) {
    return { error: "Completa todos los campos." }
  }
  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres." }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await getSiteUrl()}/auth/callback?next=/dashboard`,
      data: { full_name: name },
    },
  })
  if (error) return { error: explainAuthError(error.message) }

  if (data.session) {
    revalidatePath("/", "layout")
    redirect("/dashboard")
  }

  return {
    success:
      "Cuenta creada. Revisa tu correo y confirma la dirección para iniciar sesión.",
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

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getSiteUrl()}/auth/callback?next=/reset-password`,
  })
  if (error) return { error: explainAuthError(error.message) }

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

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: explainAuthError(error.message) }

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
    return { error: "El nombre debe tener al menos 2 caracteres." }
  }

  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) redirect("/login")

  const { error } = await supabase.auth.updateUser({
    data: { full_name: name },
  })
  if (error) return { error: explainAuthError(error.message) }

  revalidatePath("/", "layout")
  return { success: "Tu perfil se actualizó correctamente." }
}

export async function signOutAction() {
  if (!isSupabaseConfigured()) redirect("/login?setup=supabase")

  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: "local" })
  if (error) redirect("/profile?error=signout")
  revalidatePath("/", "layout")
  redirect("/login")
}
