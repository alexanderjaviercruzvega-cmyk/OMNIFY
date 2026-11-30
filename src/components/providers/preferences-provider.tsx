"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { toast } from "sonner"

import {
  UI_MESSAGES,
  type AppLanguage,
  type UiMessages,
} from "@/lib/preferences/messages"

export interface NotificationSettings {
  toastsEnabled: boolean
  soundEnabled: boolean
  browserEnabled: boolean
}

export interface InboxNotification {
  id: string
  title: string
  detail: string
  createdAt: string
  read: boolean
  kind: "system" | "test" | "activity"
}

export type BrowserPermissionState =
  | "granted"
  | "denied"
  | "default"
  | "unsupported"

interface PreferencesContextValue {
  language: AppLanguage
  setLanguage: (lang: AppLanguage) => void
  notifications: NotificationSettings
  updateNotifications: (patch: Partial<NotificationSettings>) => void
  browserPermission: BrowserPermissionState
  requestBrowserPermission: () => Promise<BrowserPermissionState>
  inbox: InboxNotification[]
  unreadCount: number
  pushNotification: (entry: {
    title: string
    detail: string
    kind?: InboxNotification["kind"]
    fireBrowser?: boolean
  }) => void
  markAllRead: () => void
  removeNotification: (id: string) => void
  clearInbox: () => void
  sendTestNotification: () => void
  t: UiMessages
}

const PREFS_STORAGE_KEY = "omnify.preferences.v1"
const INBOX_STORAGE_KEY = "omnify.notifications.v1"

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  toastsEnabled: true,
  soundEnabled: true,
  browserEnabled: false,
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

function playSubtleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(660, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.25)
  } catch {
    // Ignorar si el navegador bloquea audio sin gesto previo.
  }
}

function getDefaultInbox(lang: AppLanguage): InboxNotification[] {
  const m = UI_MESSAGES[lang].notifications
  const now = new Date().toISOString()
  return [
    {
      id: "seed-catalog",
      title: m.welcomeTitle,
      detail: m.welcomeDetail,
      createdAt: now,
      read: false,
      kind: "system",
    },
    {
      id: "seed-prefs",
      title: m.tipsTitle,
      detail: m.tipsDetail,
      createdAt: now,
      read: false,
      kind: "system",
    },
  ]
}

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [language, setLanguageState] = useState<AppLanguage>("es")
  const [notifications, setNotificationsState] = useState<NotificationSettings>(
    DEFAULT_NOTIFICATIONS
  )
  const [browserPermission, setBrowserPermission] =
    useState<BrowserPermissionState>("default")
  const [inbox, setInbox] = useState<InboxNotification[]>([])

  useEffect(() => {
    let loadedLang: AppLanguage = "es"
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as {
          language?: AppLanguage
          notifications?: Partial<NotificationSettings>
        }
        if (parsed.language === "es" || parsed.language === "en") {
          loadedLang = parsed.language
          setLanguageState(parsed.language)
        }
        if (parsed.notifications) {
          setNotificationsState({
            toastsEnabled:
              typeof parsed.notifications.toastsEnabled === "boolean"
                ? parsed.notifications.toastsEnabled
                : true,
            soundEnabled:
              typeof parsed.notifications.soundEnabled === "boolean"
                ? parsed.notifications.soundEnabled
                : true,
            browserEnabled:
              typeof parsed.notifications.browserEnabled === "boolean"
                ? parsed.notifications.browserEnabled
                : false,
          })
        }
      }
    } catch {
      // Ignorar preferencias inválidas.
    }

    document.documentElement.lang = loadedLang

    if (typeof window !== "undefined" && "Notification" in window) {
      setBrowserPermission(window.Notification.permission)
    } else {
      setBrowserPermission("unsupported")
    }

    try {
      const rawInbox = window.localStorage.getItem(INBOX_STORAGE_KEY)
      if (rawInbox) {
        const parsed = JSON.parse(rawInbox)
        if (Array.isArray(parsed)) {
          setInbox(parsed as InboxNotification[])
          return
        }
      }
    } catch {
      // Ignorar bandeja inválida.
    }
    setInbox(getDefaultInbox(loadedLang))
  }, [])

  const persistPrefs = useCallback(
    (nextLang: AppLanguage, nextNotif: NotificationSettings) => {
      try {
        window.localStorage.setItem(
          PREFS_STORAGE_KEY,
          JSON.stringify({ language: nextLang, notifications: nextNotif })
        )
      } catch {
        // Ignorar errores de cuota.
      }
    },
    []
  )

  const persistInbox = useCallback((next: InboxNotification[]) => {
    setInbox(next)
    try {
      window.localStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignorar errores de cuota.
    }
  }, [])

  const setLanguage = useCallback(
    (lang: AppLanguage) => {
      setLanguageState(lang)
      document.documentElement.lang = lang
      persistPrefs(lang, notifications)
      if (notifications.toastsEnabled) {
        toast.success(
          lang === "es"
            ? "Idioma cambiado a Español."
            : "Interface language switched to English."
        )
      }
    },
    [notifications, persistPrefs]
  )

  const updateNotifications = useCallback(
    (patch: Partial<NotificationSettings>) => {
      setNotificationsState((prev) => {
        const next = { ...prev, ...patch }
        persistPrefs(language, next)
        return next
      })
    },
    [language, persistPrefs]
  )

  const requestBrowserPermission =
    useCallback(async (): Promise<BrowserPermissionState> => {
      if (typeof window === "undefined" || !("Notification" in window)) {
        setBrowserPermission("unsupported")
        return "unsupported"
      }
      try {
        const result = await window.Notification.requestPermission()
        setBrowserPermission(result)
        return result
      } catch {
        const current = window.Notification.permission
        setBrowserPermission(current)
        return current
      }
    }, [])

  const pushNotification = useCallback(
    (entry: {
      title: string
      detail: string
      kind?: InboxNotification["kind"]
      fireBrowser?: boolean
    }) => {
      const nextItem: InboxNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: entry.title,
        detail: entry.detail,
        createdAt: new Date().toISOString(),
        read: false,
        kind: entry.kind ?? "activity",
      }
      setInbox((prev) => {
        const next = [nextItem, ...prev].slice(0, 25)
        try {
          window.localStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(next))
        } catch {
          // Ignorar errores de cuota.
        }
        return next
      })

      if (notifications.soundEnabled) {
        playSubtleChime()
      }

      if (
        entry.fireBrowser &&
        notifications.browserEnabled &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        window.Notification.permission === "granted"
      ) {
        try {
          new window.Notification(entry.title, {
            body: entry.detail,
          })
        } catch {
          // Ignorar errores de notificación nativa.
        }
      }
    },
    [notifications.browserEnabled, notifications.soundEnabled]
  )

  const markAllRead = useCallback(() => {
    persistInbox(inbox.map((item) => ({ ...item, read: true })))
  }, [inbox, persistInbox])

  const removeNotification = useCallback(
    (id: string) => {
      persistInbox(inbox.filter((item) => item.id !== id))
    },
    [inbox, persistInbox]
  )

  const clearInbox = useCallback(() => {
    persistInbox([])
  }, [persistInbox])

  const sendTestNotification = useCallback(() => {
    const m = UI_MESSAGES[language].notifications
    pushNotification({
      title: m.testTitle,
      detail: m.testDetail,
      kind: "test",
      fireBrowser: true,
    })
    if (notifications.toastsEnabled) {
      toast.success(m.testTitle, { description: m.testDetail })
    }
  }, [language, notifications.toastsEnabled, pushNotification])

  const unreadCount = useMemo(
    () => inbox.filter((item) => !item.read).length,
    [inbox]
  )

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language,
      setLanguage,
      notifications,
      updateNotifications,
      browserPermission,
      requestBrowserPermission,
      inbox,
      unreadCount,
      pushNotification,
      markAllRead,
      removeNotification,
      clearInbox,
      sendTestNotification,
      t: UI_MESSAGES[language],
    }),
    [
      language,
      setLanguage,
      notifications,
      updateNotifications,
      browserPermission,
      requestBrowserPermission,
      inbox,
      unreadCount,
      pushNotification,
      markAllRead,
      removeNotification,
      clearInbox,
      sendTestNotification,
    ]
  )

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error("usePreferences must be used within PreferencesProvider")
  }
  return ctx
}
