export type AiProviderId = "gemini" | "openai"

export type AiTaskType =
  | "assistant"
  | "summarize"
  | "ideas"
  | "coding"

export interface AiChatMessage {
  role: "user" | "assistant"
  content: string
}

export interface AiProviderStatus {
  configured: boolean
  provider: AiProviderId | null
  providerLabel: string
  model: string | null
}

export interface AiCompletionResult {
  text: string
  provider: AiProviderId
  model: string
}

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini"

/**
 * Inspecciona únicamente variables de entorno de servidor (nunca NEXT_PUBLIC_)
 * para determinar el proveedor de IA disponible sin exponer claves al cliente.
 */
export function getAiProviderStatus(): AiProviderStatus {
  const preferred = process.env.AI_PROVIDER?.trim().toLowerCase()
  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  const openaiKey = process.env.OPENAI_API_KEY?.trim()

  const geminiModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL
  const openaiModel = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL

  if (preferred === "openai" && openaiKey) {
    return {
      configured: true,
      provider: "openai",
      providerLabel: "OpenAI",
      model: openaiModel,
    }
  }

  if (geminiKey) {
    return {
      configured: true,
      provider: "gemini",
      providerLabel: "Google Gemini",
      model: geminiModel,
    }
  }

  if (openaiKey) {
    return {
      configured: true,
      provider: "openai",
      providerLabel: "OpenAI",
      model: openaiModel,
    }
  }

  return {
    configured: false,
    provider: null,
    providerLabel: "Sin configurar",
    model: null,
  }
}

async function callGemini({
  systemPrompt,
  messages,
  temperature,
  model,
}: {
  systemPrompt: string
  messages: AiChatMessage[]
  temperature: number
  model: string
}): Promise<AiCompletionResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error("Falta la variable de entorno GEMINI_API_KEY.")
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: messages.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      })),
      generationConfig: {
        temperature,
        maxOutputTokens: 2048,
      },
    }),
  })

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => "")
    console.error("[OMNIFY AI Gemini]", response.status, errorPayload.slice(0, 300))
    if (response.status === 401 || response.status === 403) {
      throw new Error("La clave GEMINI_API_KEY no es válida o no tiene permisos.")
    }
    if (response.status === 429) {
      throw new Error("Se alcanzó el límite de cuota temporal de Gemini. Intenta de nuevo en unos momentos.")
    }
    throw new Error(`El proveedor Gemini devolvió un error (${response.status}).`)
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> }
    }>
  }

  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? ""

  if (!text) {
    throw new Error("El modelo no devolvió contenido para esta solicitud.")
  }

  return { text, provider: "gemini", model }
}

async function callOpenAi({
  systemPrompt,
  messages,
  temperature,
  model,
}: {
  systemPrompt: string
  messages: AiChatMessage[]
  temperature: number
  model: string
}): Promise<AiCompletionResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    throw new Error("Falta la variable de entorno OPENAI_API_KEY.")
  }

  const baseUrl = (
    process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1"
  ).replace(/\/$/, "")

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      max_tokens: 2048,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
      ],
    }),
  })

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => "")
    console.error("[OMNIFY AI OpenAI]", response.status, errorPayload.slice(0, 300))
    if (response.status === 401) {
      throw new Error("La clave OPENAI_API_KEY no es válida.")
    }
    if (response.status === 429) {
      throw new Error("Se alcanzó el límite de cuota de la API de IA. Intenta más tarde.")
    }
    throw new Error(`El proveedor de IA devolvió un error (${response.status}).`)
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }

  const text = data.choices?.[0]?.message?.content?.trim() ?? ""
  if (!text) {
    throw new Error("El modelo no devolvió contenido para esta solicitud.")
  }

  return { text, provider: "openai", model }
}

const SYSTEM_PROMPTS: Record<AiTaskType, string> = {
  assistant:
    "Eres el asistente inteligente de OMNIFY. Responde siempre en español claro, estructurado, útil y directo. No inventes datos ni finjas acciones que no puedes ejecutar.",
  summarize:
    "Eres un especialista en síntesis de documentos dentro de OMNIFY. Resume fielmente en español únicamente la información presente en el texto proporcionado, sin añadir hechos inventados.",
  ideas:
    "Eres un estratega creativo y redactor en OMNIFY. Genera ideas prácticas, textos claros y propuestas accionables en español adaptadas al tono y formato solicitados.",
  coding:
    "Eres un ingeniero de software senior en OMNIFY. Explica, depura, refactoriza o genera código limpio, seguro y bien estructurado en español, señalando claramente causas y mejoras.",
}

/** Ejecuta una solicitud real contra el proveedor configurado por variables de entorno. */
export async function runAiCompletion({
  task,
  messages,
  temperature = 0.5,
}: {
  task: AiTaskType
  messages: AiChatMessage[]
  temperature?: number
}): Promise<AiCompletionResult> {
  const status = getAiProviderStatus()
  if (!status.configured || !status.provider || !status.model) {
    throw new Error("AI_NOT_CONFIGURED")
  }

  const systemPrompt = SYSTEM_PROMPTS[task]
  if (status.provider === "gemini") {
    return callGemini({
      systemPrompt,
      messages,
      temperature,
      model: status.model,
    })
  }

  return callOpenAi({
    systemPrompt,
    messages,
    temperature,
    model: status.model,
  })
}
