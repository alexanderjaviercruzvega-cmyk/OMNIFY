"use client"

import Link from "next/link"
import { Lock } from "lucide-react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ToolActionProps {
  name: string
  href: string
  available: boolean
  locked?: boolean
}

/**
 * Acción de una herramienta. Es el único fragmento interactivo de la tarjeta,
 * por lo que vive en un componente cliente con datos serializables.
 */
export function ToolAction({
  name,
  href,
  available,
  locked = false,
}: ToolActionProps) {
  if (locked) {
    return (
      <Link
        href="/pricing"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "w-fit gap-1.5 border-brand-violet/40 text-brand-violet hover:bg-brand-violet/10 dark:text-violet-300"
        )}
      >
        <Lock className="size-3.5" />
        Desbloquear con Pro
      </Link>
    )
  }

  if (available) {
    return (
      <Link
        href={href}
        className={cn(buttonVariants({ size: "sm" }), "w-fit")}
      >
        Abrir herramienta
      </Link>
    )
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="w-fit"
      onClick={() =>
        toast.info(`${name} estará disponible próximamente.`, {
          description: "Esta herramienta se desarrollará en una fase posterior.",
        })
      }
    >
      Próximamente
    </Button>
  )
}
