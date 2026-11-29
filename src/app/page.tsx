import Link from "next/link"
import {
  ArrowRight,
  LayoutDashboard,
  Layers,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import { AuroraBackground } from "@/components/shared/aurora-background"
import { BrandLogo } from "@/components/shared/brand-logo"
import { GlassPanel } from "@/components/shared/glass-panel"
import { SectionCard } from "@/components/shared/section-card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { sections } from "@/lib/constants/navigation"
import { tools } from "@/lib/constants/tools"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

interface Feature {
  icon: LucideIcon
  title: string
  description: string
}

const features: Feature[] = [
  {
    icon: Layers,
    title: "Sistema modular",
    description:
      "Siete secciones independientes que comparten el mismo lenguaje visual y de navegación.",
  },
  {
    icon: Zap,
    title: "Rápido y fluido",
    description:
      "Interfaz reactiva con transiciones suaves y búsqueda global accesible desde cualquier pantalla.",
  },
  {
    icon: ShieldCheck,
    title: "Datos honestos",
    description:
      "Cada herramienta muestra su estado real. Nada se presenta como funcional si aún no lo está.",
  },
]

/** Página de presentación pública de OMNIFY. */
export default async function LandingPage() {
  let isAuthenticated = false

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      isAuthenticated = Boolean(user)
    } catch {
      isAuthenticated = false
    }
  }

  return (
    <div className="relative min-h-svh">
      <AuroraBackground />

      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandLogo />

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#secciones" className="transition-colors hover:text-foreground">
              Secciones
            </a>
            <a
              href="#plataforma"
              className="transition-colors hover:text-foreground"
            >
              Plataforma
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
              >
                <LayoutDashboard className="size-4" />
                Ir al panel
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" })
                  )}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/register"
                  className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
                >
                  <UserPlus className="size-4" />
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 text-center sm:px-6 sm:pt-28">
          <Badge variant="outline" className="mx-auto gap-1.5">
            <Sparkles className="size-3.5" />
            One Platform. Endless Possibilities.
          </Badge>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Todo lo que necesitas,{" "}
            <span className="text-gradient">en una sola plataforma</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground text-balance sm:text-lg">
            OMNIFY reúne inteligencia artificial, creatividad, desarrollo, utilidades,
            productividad y aprendizaje en un ecosistema modular que crece por fases.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5")}
              >
                Ir al panel
                <ArrowRight className="size-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5")}
                >
                  Crear cuenta gratis
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 px-5"
                  )}
                >
                  Iniciar sesión
                </Link>
              </>
            )}
            <a
              href="#secciones"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 px-5"
              )}
            >
              Ver secciones
            </a>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Cuenta gratuita para acceder · {tools.length} herramientas en el catálogo
          </p>
        </section>

        <section id="secciones" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Siete módulos, un mismo sistema
            </h2>
            <p className="mt-3 text-muted-foreground text-balance">
              Cada sección agrupa herramientas afines con la misma experiencia visual y
              de navegación.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((section) => (
              <SectionCard key={section.id} section={section} />
            ))}
          </div>
        </section>

        <section id="plataforma" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <GlassPanel key={feature.title} className="space-y-3 p-6">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-lg shadow-brand-violet/25">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="font-medium">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </GlassPanel>
              )
            })}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <GlassPanel className="relative overflow-hidden p-8 text-center sm:p-12">
            <div className="absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-brand-violet/25 blur-3xl" />
            <div className="relative space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Empieza a explorar OMNIFY
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground text-balance">
                La plataforma crece por fases. Hoy puedes recorrer la estructura; después,
                usar cada herramienta.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5")}
                  >
                    Entrar al panel
                    <ArrowRight className="size-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5")}
                    >
                      Crear cuenta
                      <ArrowRight className="size-4" />
                    </Link>
                    <Link
                      href="/login"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "h-11 px-5"
                      )}
                    >
                      Iniciar sesión
                    </Link>
                  </>
                )}
              </div>
            </div>
          </GlassPanel>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <BrandLogo />
          <p>OMNIFY · One Platform. Endless Possibilities.</p>
        </div>
      </footer>
    </div>
  )
}
