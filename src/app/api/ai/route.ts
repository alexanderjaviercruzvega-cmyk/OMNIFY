import { NextResponse, type NextRequest } from "next/server"

import {
  getAiProviderStatus,
  runAiCompletion,
  type AiChatMessage,
  type AiTaskType,
} from "@/lib/ai/provider"
import { resolveAccessFromMetadata } from "@/lib/billing/access"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

const ALLOWED_TASKS = new Set<AiTaskType>([
  "assistant",
  "summarize",
  "ideas",
  "coding",
  "analyze",
])

const PRO_AI_TASKS = new Set<AiTaskType>(["ideas", "coding", "analyze"])

const MAX_MESSAGES = 16
const MAX_TOTAL_CHARS = 24000

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Autenticación no configurada en el servidor." },
      { status: 503 }
    )
  }

  // Protege las claves API permitiendo uso únicamente a usuarios autenticados.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión para usar AI Center." },
      { status: 401 }
    )
  }

  const status = getAiProviderStatus()
  if (!status.configured) {
    return NextResponse.json(
      {
        error:
          "Todavía no hay una clave API de IA configurada en el servidor. Añade GEMINI_API_KEY u OPENAI_API_KEY en .env.local (y en Vercel) para activar las respuestas reales.",
        code: "AI_NOT_CONFIGURED",
      },
      { status: 503 }
    )
  }

  let body: {
    task?: unknown
    messages?: unknown
    temperature?: unknown
  }

  try {
    body = (await request.json()) as {
      task?: unknown
      messages?: unknown
      temperature?: unknown
    }
  } catch {
    return NextResponse.json(
      { error: "Solicitud JSON no válida." },
      { status: 400 }
    )
  }

  const task =
    typeof body.task === "string" && ALLOWED_TASKS.has(body.task as AiTaskType)
      ? (body.task as AiTaskType)
      : null
  if (!task) {
    return NextResponse.json(
      { error: "Tipo de herramienta de IA no válido." },
      { status: 400 }
    )
  }

  if (PRO_AI_TASKS.has(task)) {
    const access = resolveAccessFromMetadata(
      user.user_metadata as Record<string, unknown> | undefined
    )
    if (!access.hasPro) {
      return NextResponse.json(
        {
          error:
            "Esta herramienta de IA requiere OMNIFY Pro o Equipos & Campus. Actívalo en Planes (/pricing).",
          code: "PRO_REQUIRED",
        },
        { status: 403 }
      )
    }
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json(
      { error: "Envía al menos un mensaje para procesar." },
      { status: 400 }
    )
  }

  const sanitized: AiChatMessage[] = []
  let totalChars = 0

  for (const item of body.messages.slice(-MAX_MESSAGES)) {
    if (
      !item ||
      typeof item !== "object" ||
      !("role" in item) ||
      !("content" in item)
    ) {
      continue
    }
    const role = (item as { role: unknown }).role
    const content = (item as { content: unknown }).content
    if (
      (role === "user" || role === "assistant") &&
      typeof content === "string" &&
      content.trim().length > 0
    ) {
      const clean = content.trim()
      totalChars += clean.length
      sanitized.push({ role, content: clean })
    }
  }

  if (sanitized.length === 0) {
    return NextResponse.json(
      { error: "El mensaje no puede estar vacío." },
      { status: 400 }
    )
  }

  if (totalChars > MAX_TOTAL_CHARS) {
    return NextResponse.json(
      {
        error: `El texto excede el límite de ${MAX_TOTAL_CHARS.toLocaleString("es-MX")} caracteres por solicitud.`,
      },
      { status: 400 }
    )
  }

  const temperature =
    typeof body.temperature === "number" &&
    Number.isFinite(body.temperature) &&
    body.temperature >= 0 &&
    body.temperature <= 1.2
      ? body.temperature
      : 0.5

  try {
    const completion = await runAiCompletion({
      task,
      messages: sanitized,
      temperature,
    })
    return NextResponse.json(completion)
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo obtener respuesta del proveedor de IA."
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
