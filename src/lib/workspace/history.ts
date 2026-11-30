"use client"

import { tools } from "@/lib/constants/tools"

export interface HistoryVisit {
  id: string
  toolId: string
  toolName: string
  section: string
  href: string
  visitedAt: string
}

const MAX_ITEMS = 60

function storageKey(userKey: string) {
  return `omnify.workspace.${userKey || "default"}.history.v1`
}

export function readHistoryVisits(userKey: string): HistoryVisit[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(storageKey(userKey))
    if (!raw) return []
    const parsed = JSON.parse(raw) as HistoryVisit[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function recordToolVisit(userKey: string, pathname: string) {
  if (typeof window === "undefined") return
  const matched = tools.find((tool) => tool.href === pathname)
  if (!matched || matched.id === "history") return

  const existing = readHistoryVisits(userKey)
  const latest = existing[0]
  // Evita duplicar la misma ruta si acaba de visitarse en el último minuto.
  if (
    latest &&
    latest.toolId === matched.id &&
    Date.now() - new Date(latest.visitedAt).getTime() < 60_000
  ) {
    return
  }

  const entry: HistoryVisit = {
    id: `${Date.now()}-${matched.id}`,
    toolId: matched.id,
    toolName: matched.name,
    section: matched.section,
    href: matched.href,
    visitedAt: new Date().toISOString(),
  }

  try {
    window.localStorage.setItem(
      storageKey(userKey),
      JSON.stringify([entry, ...existing].slice(0, MAX_ITEMS))
    )
  } catch {
    // Ignora almacenamiento bloqueado.
  }
}

export function clearHistoryVisits(userKey: string) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(storageKey(userKey))
  } catch {
    // Ignora error.
  }
}

export function removeHistoryVisit(userKey: string, id: string): HistoryVisit[] {
  const next = readHistoryVisits(userKey).filter((item) => item.id !== id)
  try {
    window.localStorage.setItem(storageKey(userKey), JSON.stringify(next))
  } catch {
    // Ignora error.
  }
  return next
}
