"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, LayoutTemplate, Sparkles } from "lucide-react"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { tools } from "@/lib/constants/tools"
import { demoTemplates, recommendationProfiles } from "@/lib/discover/data"
import { demoCourses } from "@/lib/learning/data"
import { cn } from "@/lib/utils"

export function RecommendationsTool() {
  const [profileId, setProfileId] = useState(recommendationProfiles[0].id)

  const profile =
    recommendationProfiles.find((item) => item.id === profileId) ??
    recommendationProfiles[0]

  const recommendedTools = profile.recommendedToolIds
    .map((id) => tools.find((tool) => tool.id === id))
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool))

  const recommendedCourses = profile.recommendedCourseIds
    .map((id) => demoCourses.find((course) => course.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))

  const recommendedTemplates = profile.recommendedTemplateIds
    .map((id) => demoTemplates.find((tpl) => tpl.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))

  return (
    <div className="space-y-6">
      <GlassPanel className="space-y-4 p-5">
        <div>
          <h2 className="font-semibold">Elige tu objetivo actual</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Sugerencias curadas según tu perfil (sin rastreo externo; personalización basada en tu selección).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {recommendationProfiles.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setProfileId(item.id)}
              className={cn(
                "rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors",
                item.id === profile.id
                  ? "border-pink-500/45 bg-pink-500/15 text-foreground"
                  : "border-foreground/10 bg-foreground/[0.02] text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground">{profile.summary}</p>
      </GlassPanel>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-brand-violet" />
          <h3 className="font-semibold">Herramientas recomendadas en OMNIFY</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {recommendedTools.map((tool) => {
            const Icon = tool.icon
            return (
              <GlassPanel
                key={tool.id}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-2">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-foreground/5 ring-1 ring-foreground/10">
                    <Icon className="size-5 text-foreground/85" />
                  </span>
                  <h4 className="font-medium">{tool.name}</h4>
                  <p className="text-xs text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
                <Link
                  href={tool.href}
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "w-fit gap-1.5"
                  )}
                >
                  Abrir
                  <ArrowRight className="size-3.5" />
                </Link>
              </GlassPanel>
            )
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 text-amber-500" />
              <h3 className="font-semibold">Cursos sugeridos</h3>
            </div>
            <Link
              href="/learning/courses"
              className="text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
              Ver todos
            </Link>
          </div>

          <ul className="space-y-3">
            {recommendedCourses.map((course) => (
              <li
                key={course.id}
                className="space-y-1.5 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{course.title}</span>
                  <Badge variant="secondary" className="text-[10px]">
                    {course.level}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {course.description}
                </p>
              </li>
            ))}
          </ul>
        </GlassPanel>

        <GlassPanel className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LayoutTemplate className="size-4 text-pink-500" />
              <h3 className="font-semibold">Plantillas sugeridas</h3>
            </div>
            <Link
              href="/discover/templates"
              className="text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
              Ver todas
            </Link>
          </div>

          <ul className="space-y-3">
            {recommendedTemplates.map((tpl) => (
              <li
                key={tpl.id}
                className="space-y-1.5 rounded-xl border border-foreground/10 bg-foreground/[0.02] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{tpl.title}</span>
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {tpl.format}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {tpl.description}
                </p>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>
    </div>
  )
}
