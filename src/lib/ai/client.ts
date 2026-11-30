"use client"

import type { AiChatMessage, AiTaskType } from "@/lib/ai/provider"

export interface AiClientResponse {
  ok: true
  text: string
  provider: string
  model: string
}

export interface AiClientError {
  ok: false
  error: string
  code?: string
}

/** Llama al endpoint interno /api/ai que protege las claves API en el servidor. */
export async function requestAiCompletion({
  task,
  messages,
  temperature = 0.5,
}: {
  task: AiTaskType
  messages: AiChatMessage[]
  temperature?: number
}): Promise<AiClientResponse | AiClientError> {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, messages, temperature }),
    })

    const data = (await response.json().catch(() => ({}))) as {
      text?: string
      provider?: string
      model?: string
      error?: string
      code?: string
    }

    if (!response.ok || !data.text) {
      return {
        ok: false,
        error:
          data.error ||
          "No se pudo completar la solicitud con el proveedor de IA.",
        code: data.code,
      }
    }

    return {
      ok: true,
      text: data.text,
      provider: data.provider ?? "",
      model: data.model ?? "",
    }
  } catch {
    return {
      ok: false,
      error: "No se pudo conectar con el servidor de OMNIFY. Inténtalo de nuevo.",
    }
  }
}
