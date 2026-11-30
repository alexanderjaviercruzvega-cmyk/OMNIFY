export type AiProviderId = "gemini" | "openai"

export type AiTaskType =
  | "assistant"
  | "summarize"
  | "ideas"
  | "coding"
  | "analyze"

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

let cachedGeminiModel: string | null = null

function normalizeGeminiModelName(name: string) {
  return name.trim().replace(/^models\//, "")
}

async function discoverActiveGeminiModel(apiKey: string): Promise<string | null> {
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        headers: { "x-goog-api-key": apiKey },
      }
    )
    if (!res.ok) return null

    const data = (await res.json()) as {
      models?: Array<{
        name?: string
        supportedGenerationMethods?: string[]
      }>
    }

    const candidates = (data.models ?? [])
      .filter(
        (m) =>
          typeof m.name === "string" &&
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent")
      )
      .map((m) => normalizeGeminiModelName(m.name!))
      .filter(
        (name) =>
          name.startsWith("gemini-") &&
          !name.includes("embedding") &&
          !name.includes("tts") &&
          !name.includes("image") &&
          !name.includes("audio") &&
          !name.includes("robotics")
      )

    if (candidates.length === 0) return null

    // Prioriza el modelo general más reciente disponible para esta clave.
    const preferredOrder = [
      (n: string) => n === "gemini-flash-latest",
      (n: string) => /gemini-4.*hydrogen/.test(n),
      (n: string) => /gemini-\d+(\.\d+)?-flash$/.test(n),
      (n: string) => n.includes("flash") && !n.includes("lite"),
      (n: string) => n.includes("flash"),
      (n: string) => /gemini-\d+(\.\d+)?-pro/.test(n),
    ]

    for (const matcher of preferredOrder) {
      const matches = candidates.filter(matcher).sort().reverse()
      if (matches.length > 0) return matches[0]
    }

    return candidates[0]
  } catch {
    return null
  }
}

function parseProviderErrorMessage(rawText: string): string {
  try {
    const parsed = JSON.parse(rawText) as {
      error?: { message?: string; status?: string }
    }
    return parsed.error?.message?.trim() ?? ""
  } catch {
    return ""
  }
}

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

async function requestGeminiModel({
  apiKey,
  model,
  systemPrompt,
  messages,
  temperature,
}: {
  apiKey: string
  model: string
  systemPrompt: string
  messages: AiChatMessage[]
  temperature: number
}) {
  const cleanModel = normalizeGeminiModelName(model)
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`

  return fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      system_instruction: {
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

  let activeModel = normalizeGeminiModelName(cachedGeminiModel || model)
  let response = await requestGeminiModel({
    apiKey,
    model: activeModel,
    systemPrompt,
    messages,
    temperature,
  })

  // Si el modelo devuelve 404 (retirado o no disponible para esta clave),
  // consultamos /v1beta/models y reintentamos automáticamente con el modelo activo.
  if (response.status === 404) {
    const discovered = await discoverActiveGeminiModel(apiKey)
    if (discovered && discovered !== activeModel) {
      activeModel = discovered
      cachedGeminiModel = discovered
      response = await requestGeminiModel({
        apiKey,
        model: activeModel,
        systemPrompt,
        messages,
        temperature,
      })
    }
  }

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => "")
    const detail = parseProviderErrorMessage(errorPayload)
    const lowerDetail = detail.toLowerCase()
    console.error("[OMNIFY AI Gemini]", response.status, activeModel, detail || errorPayload.slice(0, 300))

    if (
      response.status === 401 ||
      response.status === 403 ||
      lowerDetail.includes("api key not valid") ||
      lowerDetail.includes("api_key_invalid")
    ) {
      throw new Error(
        "La clave GEMINI_API_KEY no es válida. Verifica en Vercel que copiaste la clave completa de Google AI Studio (empieza con AIza) sin espacios ni comillas."
      )
    }
    if (lowerDetail.includes("location is not supported")) {
      throw new Error(
        "Google Gemini no está habilitado desde la región del servidor. Configura OPENAI_API_KEY o cambia la región de funciones en Vercel."
      )
    }
    if (response.status === 429) {
      throw new Error(
        "Se alcanzó el límite de cuota temporal de Gemini. Intenta de nuevo en unos momentos."
      )
    }
    throw new Error(
      detail
        ? `Error de Gemini (${response.status} · ${activeModel}): ${detail.slice(0, 180)}`
        : `El proveedor Gemini devolvió un error (${response.status}) con el modelo ${activeModel}.`
    )
  }

  cachedGeminiModel = activeModel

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

  return { text, provider: "gemini", model: activeModel }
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
  analyze:
    "Eres un analista de datos e información dentro de OMNIFY. Extrae patrones, hallazgos clave, métricas relevantes, posibles anomalías y recomendaciones prácticas en español basándote estrictamente en los datos proporcionados.",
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
