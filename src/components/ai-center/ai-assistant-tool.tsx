"use client"

import { useRef, useState } from "react"
import { Bot, Copy, Loader2, Send, Trash2, User } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { requestAiCompletion } from "@/lib/ai/client"
import type { AiChatMessage } from "@/lib/ai/provider"
import { cn } from "@/lib/utils"

interface DisplayMessage extends AiChatMessage {
  id: string
  model?: string
}

const STARTER_PROMPTS = [
  "Ayúdame a planificar las fases de una aplicación web desde cero.",
  "Explícame de forma clara cómo funciona Row Level Security en Supabase.",
  "Dame 5 consejos prácticos para mejorar la accesibilidad de una interfaz.",
  "Redacta un mensaje breve y profesional para presentar un proyecto.",
]

export function AiAssistantTool({ configured }: { configured: boolean }) {
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  async function sendPrompt(rawText: string) {
    const clean = rawText.trim()
    if (!clean || loading) return

    const userMsg: DisplayMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    }

    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput("")
    setError(null)
    setLoading(true)

    const result = await requestAiCompletion({
      task: "assistant",
      messages: nextHistory.map(({ role, content }) => ({ role, content })),
      temperature: 0.6,
    })

    setLoading(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    const assistantMsg: DisplayMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: result.text,
      model: result.model,
    }
    setMessages((prev) => [...prev, assistantMsg])
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    })
  }

  async function copyMessage(text: string) {
    await navigator.clipboard.writeText(text)
    toast.success("Respuesta copiada.")
  }

  return (
    <GlassPanel className="flex min-h-[34rem] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-foreground/10 bg-foreground/[0.03] px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-brand-violet" />
          <span className="text-sm font-medium">Conversación con IA</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={messages.length === 0 || loading}
          onClick={() => {
            setMessages([])
            setError(null)
          }}
          className="gap-1 text-muted-foreground"
        >
          <Trash2 className="size-3.5" />
          Limpiar chat
        </Button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6 scrollbar-slim">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center justify-center space-y-5 py-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-brand-violet/25">
              <Bot className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">
                ¿En qué te ayudo hoy?
              </h2>
              <p className="text-sm text-muted-foreground">
                Escribe cualquier consulta técnica, creativa o de organización.
              </p>
            </div>
            <div className="grid w-full gap-2 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    if (configured) void sendPrompt(prompt)
                    else setInput(prompt)
                  }}
                  className="rounded-xl border border-foreground/10 bg-foreground/[0.02] p-3 text-left text-xs text-muted-foreground transition-colors hover:border-brand-violet/40 hover:text-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white">
                  <Bot className="size-4" />
                </span>
              )}

              <div
                className={cn(
                  "max-w-[85%] space-y-2 rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                  msg.role === "user"
                    ? "bg-brand-violet text-white"
                    : "border border-foreground/10 bg-foreground/[0.04] text-foreground"
                )}
              >
                <div>{msg.content}</div>
                {msg.role === "assistant" && (
                  <div className="flex items-center justify-between gap-3 border-t border-foreground/10 pt-2 text-[11px] text-muted-foreground">
                    <span className="font-mono">{msg.model || "IA"}</span>
                    <button
                      type="button"
                      onClick={() => void copyMessage(msg.content)}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      <Copy className="size-3" />
                      Copiar
                    </button>
                  </div>
                )}
              </div>

              {msg.role === "user" && (
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground/10">
                  <User className="size-4" />
                </span>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-brand-violet" />
            Generando respuesta...
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          void sendPrompt(input)
        }}
        className="border-t border-foreground/10 bg-background/60 p-3 sm:p-4"
      >
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                void sendPrompt(input)
              }
            }}
            placeholder="Escribe tu mensaje... (Enter para enviar, Shift+Enter para nueva línea)"
            className="max-h-36 min-h-11 resize-none text-sm"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            className="h-11 gap-1.5 px-4"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            <span className="hidden sm:inline">Enviar</span>
          </Button>
        </div>
      </form>
    </GlassPanel>
  )
}
