import Link from "next/link"
import { Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"

interface BrandLogoProps {
  href?: string
  showWordmark?: boolean
  className?: string
}

/** Logotipo de OMNIFY: marca con degradado + wordmark opcional. */
export function BrandLogo({
  href = "/",
  showWordmark = true,
  className,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient shadow-lg shadow-brand-violet/25 transition-transform duration-300 group-hover:scale-105">
        <Sparkles className="size-5 text-white" />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-semibold tracking-tight">
            OMNIFY
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            One Platform
          </span>
        </span>
      )}
    </Link>
  )
}
