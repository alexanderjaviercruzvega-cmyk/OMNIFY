"use client"

import Link from "next/link"
import { Bell, CheckCheck, Rocket, Settings, Sparkles, Trash2, X } from "lucide-react"

import { usePreferences } from "@/components/providers/preferences-provider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export function NotificationsMenu() {
  const {
    inbox,
    unreadCount,
    markAllRead,
    removeNotification,
    clearInbox,
    t,
  } = usePreferences()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t.notifications.title}
          />
        }
      >
        <span className="relative">
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-brand-violet ring-2 ring-background" />
          )}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
          <div>
            <p className="text-sm font-medium">{t.notifications.title}</p>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0
                ? t.notifications.unread(unreadCount)
                : t.notifications.allCaughtUp}
            </p>
          </div>
          {inbox.length > 0 && (
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={markAllRead}
                  className="h-7 gap-1 px-2 text-[11px]"
                >
                  <CheckCheck className="size-3.5" />
                  {t.notifications.markAllRead}
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={clearInbox}
                aria-label={t.notifications.clearAll}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          )}
        </div>

        <div className="max-h-72 overflow-y-auto p-1 scrollbar-slim">
          {inbox.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              {t.notifications.empty}
            </p>
          ) : (
            inbox.map((item) => {
              const Icon = item.kind === "test" ? Sparkles : Rocket
              return (
                <div
                  key={item.id}
                  className={cn(
                    "group flex items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-foreground/5",
                    !item.read && "bg-brand-violet/[0.06]"
                  )}
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-brand-violet" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </span>
                      {!item.read && (
                        <span className="size-1.5 shrink-0 rounded-full bg-brand-violet" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeNotification(item.id)}
                    aria-label={`Dismiss ${item.title}`}
                    className="mt-0.5 shrink-0 rounded p-0.5 text-muted-foreground/70 opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )
            })
          )}
        </div>

        <DropdownMenuSeparator className="my-0" />
        <div className="p-1">
          <DropdownMenuItem render={<Link href="/settings" />}>
            <Settings className="size-4" />
            {t.notifications.openSettings}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
