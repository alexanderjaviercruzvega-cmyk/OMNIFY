import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"

import { AuroraBackground } from "@/components/shared/aurora-background"
import { GlassPanel } from "@/components/shared/glass-panel"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Página 404 personalizada. */
export default function NotFound() {
  return (
    <div className="relative flex min-h-svh items-center justify-center p-4">
      <AuroraBackground />
      <GlassPanel className="w-full max-w-md p-8 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-brand-violet/25">
          <Compass className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          Página no encontrada
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          La ruta que buscas no existe o todavía no forma parte de la plataforma.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className={cn(buttonVariants())}>
            Ir al panel
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }), "gap-1.5")}
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Link>
        </div>
      </GlassPanel>
    </div>
  )
}
