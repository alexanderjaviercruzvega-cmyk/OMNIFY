import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/**
 * Superficie reutilizable con efecto glassmorphism moderado.
 * Base visual común para tarjetas, paneles y menús de OMNIFY.
 */
export function GlassPanel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-xl border border-foreground/10 bg-card/60 backdrop-blur-xl",
        className
      )}
      {...props}
    />
  )
}
