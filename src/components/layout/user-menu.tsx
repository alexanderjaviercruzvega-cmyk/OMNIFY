"use client"

import Link from "next/link"
import { Crown, LogOut, Settings, User } from "lucide-react"

import { usePreferences } from "@/components/providers/preferences-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { signOutAction } from "@/lib/actions/auth"
import type { AccountSummary } from "@/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function UserMenu({ account }: { account: AccountSummary }) {
  const { t } = usePreferences()
  const initials = (account.displayName || account.email || "U")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" aria-label={t.userMenu.account} />
        }
      >
        <Avatar className="size-7">
          <AvatarFallback className="bg-brand-gradient text-white">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-56">
        <div className="px-2 py-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium">
              {account.displayName || t.userMenu.myAccount}
            </p>
            {account.planLabel && (
              <span className="shrink-0 rounded-full bg-brand-violet/15 px-2 py-0.5 text-[10px] font-medium text-brand-violet dark:text-violet-300">
                {account.planLabel}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">{account.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/profile" />}>
          <User className="size-4" />
          {t.userMenu.profile}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/pricing" />}>
          <Crown className="size-4" />
          {t.nav.pricing}
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/settings" />}>
          <Settings className="size-4" />
          {t.userMenu.settings}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => void signOutAction()}
        >
          <LogOut className="size-4" />
          {t.userMenu.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
