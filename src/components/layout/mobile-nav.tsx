"use client"

import { SidebarNav } from "@/components/layout/sidebar-nav"
import { BrandLogo } from "@/components/shared/brand-logo"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

interface MobileNavProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Menú lateral para móvil y tablet, dentro de un panel lateral. */
export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-72 gap-0 p-0" showCloseButton={false}>
        <SheetHeader className="h-16 shrink-0 justify-center border-b border-sidebar-border px-4">
          <SheetTitle className="sr-only">Navegación principal</SheetTitle>
          <BrandLogo />
        </SheetHeader>
        <div className="flex-1 overflow-y-auto py-4 scrollbar-slim">
          <SidebarNav onNavigate={() => onOpenChange(false)} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
