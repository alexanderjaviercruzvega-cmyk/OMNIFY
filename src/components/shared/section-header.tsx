import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface SectionHeaderProps {
  icon?: LucideIcon
  title: string
  description?: string
  gradient?: string
  children?: ReactNode
}

/** Cabecera reutilizable de página/sección con icono de acento. */
export function SectionHeader({
  icon: Icon,
  title,
  description,
  gradient = "from-violet-500 to-fuchsia-500",
  children,
}: SectionHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-4">
        {Icon && (
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-lg",
              gradient
            )}
          >
            <Icon className="size-6" />
          </span>
        )}
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              {description}
            </p>
          )}
        </div>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </header>
  )
}
