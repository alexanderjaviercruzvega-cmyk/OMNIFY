import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"

const MIN_ELAPSED_MS = 800
const MAX_ELAPSED_MS = 30 * 60 * 1000

function getSigningSecret() {
  const seed =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "omnify-local-seed"
  return `omnify-human-check:${seed}`
}

function signPayload(payload: string) {
  return createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url")
}

/** Genera un token firmado por el servidor para validar la verificación humana. */
export function createHumanCheckToken() {
  const issuedAt = Date.now().toString(36)
  const nonce = randomBytes(8).toString("base64url")
  const payload = `${issuedAt}.${nonce}`
  const signature = signPayload(payload)
  return `${payload}.${signature}`
}

/** Verifica en servidor que el formulario pasó el control anti-bot. */
export function verifyHumanCheck({
  confirmed,
  honeypot,
  token,
}: {
  confirmed: string
  honeypot: string
  token: string
}): { ok: true } | { ok: false; error: string } {
  if (honeypot.trim().length > 0) {
    return { ok: false, error: "No se pudo validar la verificación de seguridad." }
  }

  if (confirmed !== "true") {
    return {
      ok: false,
      error: "Confirma que no eres un robot antes de crear tu cuenta.",
    }
  }

  const parts = token.split(".")
  if (parts.length !== 3) {
    return {
      ok: false,
      error: "La verificación de seguridad expiró. Recarga la página e inténtalo de nuevo.",
    }
  }

  const [issuedAtRaw, nonce, providedSignature] = parts
  const expectedSignature = signPayload(`${issuedAtRaw}.${nonce}`)

  const providedBuf = Buffer.from(providedSignature)
  const expectedBuf = Buffer.from(expectedSignature)
  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return {
      ok: false,
      error: "La verificación de seguridad no es válida. Recarga la página e inténtalo de nuevo.",
    }
  }

  const issuedAt = Number.parseInt(issuedAtRaw, 36)
  const elapsed = Date.now() - issuedAt
  if (!Number.isFinite(issuedAt) || elapsed > MAX_ELAPSED_MS) {
    return {
      ok: false,
      error: "El formulario expiró. Recarga la página y vuelve a intentarlo.",
    }
  }

  if (elapsed < MIN_ELAPSED_MS) {
    return {
      ok: false,
      error: "Completa la verificación «No soy un robot» e inténtalo de nuevo.",
    }
  }

  return { ok: true }
}
