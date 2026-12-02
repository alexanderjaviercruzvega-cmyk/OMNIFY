"use client"

import {
  Bell,
  BellRing,
  Check,
  Crown,
  Languages,
  Palette,
  Settings as SettingsIcon,
  UserCog,
  Volume2,
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import { usePreferences } from "@/components/providers/preferences-provider"
import { GlassPanel } from "@/components/shared/glass-panel"
import { SectionHeader } from "@/components/shared/section-header"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import type { AppLanguage } from "@/lib/preferences/messages"
import { cn } from "@/lib/utils"

function PreferenceSwitch({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean
  disabled?: boolean
  label: string
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "border-brand-violet/60 bg-brand-violet"
          : "border-foreground/15 bg-foreground/10"
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-4 rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-5.5" : "translate-x-1"
        )}
      />
    </button>
  )
}

export function SettingsPanel() {
  const {
    language,
    setLanguage,
    notifications,
    updateNotifications,
    browserPermission,
    requestBrowserPermission,
    sendTestNotification,
    t,
  } = usePreferences()

  const languageOptions: Array<{ code: AppLanguage; label: string; tag: string }> = [
    { code: "es", label: "Español", tag: "ES" },
    { code: "en", label: "English", tag: "EN" },
  ]

  async function handleToggleBrowserNotifications() {
    if (notifications.browserEnabled) {
      updateNotifications({ browserEnabled: false })
      return
    }

    if (browserPermission === "unsupported") {
      toast.error(t.settings.permissionUnsupported)
      return
    }

    if (browserPermission === "granted") {
      updateNotifications({ browserEnabled: true })
      return
    }

    const permission = await requestBrowserPermission()
    if (permission === "granted") {
      updateNotifications({ browserEnabled: true })
      if (notifications.toastsEnabled) {
        toast.success(t.settings.permissionGranted)
      }
    } else if (permission === "denied") {
      updateNotifications({ browserEnabled: false })
      toast.error(t.settings.permissionDenied)
    }
  }

  const permissionLabel =
    browserPermission === "granted"
      ? t.settings.permissionGranted
      : browserPermission === "denied"
        ? t.settings.permissionDenied
        : browserPermission === "unsupported"
          ? t.settings.permissionUnsupported
          : t.settings.permissionDefault

  return (
    <div className="space-y-8">
      <SectionHeader
        icon={SettingsIcon}
        title={t.settings.title}
        description={t.settings.subtitle}
        gradient="from-slate-500 to-slate-700"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <Palette className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">{t.settings.themeTitle}</p>
              <p className="text-sm text-muted-foreground">
                {t.settings.themeDesc}
              </p>
            </div>
          </div>
          <ThemeToggle />
        </GlassPanel>

        <GlassPanel className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <Languages className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">{t.settings.languageTitle}</p>
              <p className="text-sm text-muted-foreground">
                {t.settings.languageDesc}
              </p>
              <p className="text-xs text-muted-foreground/80">
                {t.settings.languageNote}
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label={t.settings.languageTitle}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-foreground/10 bg-foreground/[0.03] p-1"
          >
            {languageOptions.map((option) => {
              const active = language === option.code
              return (
                <button
                  key={option.code}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setLanguage(option.code)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-brand-violet text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && <Check className="size-3.5" />}
                  <span>{option.label}</span>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      active ? "text-white/80" : "text-muted-foreground"
                    )}
                  >
                    {option.tag}
                  </span>
                </button>
              )
            })}
          </div>
        </GlassPanel>

        <GlassPanel className="space-y-5 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground/10 pb-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
                <Bell className="size-5 text-foreground/80" />
              </span>
              <div className="space-y-1">
                <p className="font-medium">{t.settings.notificationsTitle}</p>
                <p className="text-sm text-muted-foreground">
                  {t.settings.notificationsDesc}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={sendTestNotification}
            >
              <BellRing className="size-4" />
              {t.settings.testButton}
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="flex items-start justify-between gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {t.settings.toastsLabel}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t.settings.toastsHint}
                </p>
              </div>
              <PreferenceSwitch
                checked={notifications.toastsEnabled}
                label={t.settings.toastsLabel}
                onToggle={() =>
                  updateNotifications({
                    toastsEnabled: !notifications.toastsEnabled,
                  })
                }
              />
            </div>

            <div className="flex items-start justify-between gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-4">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Volume2 className="size-3.5 text-muted-foreground" />
                  {t.settings.soundLabel}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t.settings.soundHint}
                </p>
              </div>
              <PreferenceSwitch
                checked={notifications.soundEnabled}
                label={t.settings.soundLabel}
                onToggle={() =>
                  updateNotifications({
                    soundEnabled: !notifications.soundEnabled,
                  })
                }
              />
            </div>

            <div className="flex items-start justify-between gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-4">
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-foreground">
                  {t.settings.browserLabel}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t.settings.browserHint}
                </p>
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[10px]",
                    browserPermission === "granted" &&
                      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                    browserPermission === "denied" &&
                      "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  )}
                >
                  {permissionLabel}
                </Badge>
              </div>
              <PreferenceSwitch
                checked={
                  notifications.browserEnabled &&
                  browserPermission === "granted"
                }
                disabled={browserPermission === "unsupported"}
                label={t.settings.browserLabel}
                onToggle={() => void handleToggleBrowserNotifications()}
              />
            </div>
          </div>
        </GlassPanel>

        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <Crown className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">
                {language === "en"
                  ? "Subscription (Simulator)"
                  : "Suscripción (Simulador)"}
              </p>
              <p className="text-sm text-muted-foreground">
                {language === "en"
                  ? "Test academic checkout, virtual cards, and payment receipt alerts."
                  : "Prueba el checkout académico, tarjetas ficticias y alertas de recibo."}
              </p>
            </div>
          </div>
          <Link
            href="/pricing"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {language === "en" ? "Open plans" : "Ver planes"}
          </Link>
        </GlassPanel>

        <GlassPanel className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
              <UserCog className="size-5 text-foreground/80" />
            </span>
            <div className="space-y-1">
              <p className="font-medium">{t.settings.accountTitle}</p>
              <p className="text-sm text-muted-foreground">
                {t.settings.accountDesc}
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {t.settings.openProfile}
          </Link>
        </GlassPanel>
      </div>
    </div>
  )
}
