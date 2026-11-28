"use client"

import Link from "next/link"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ToolActionProps {
  name: string
  href: string
  available: boolean
}

/**
 * Acción de una herramienta. Es el único fragmento interactivo de la tarjeta,
 * por lo que vive en un componente cliente con datos serializables.
 */
export function ToolAction({ name, href, available }: ToolActionProps) {
  if (available) {
    return (
      <Link
        href={href}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "w-fit"
        )}
      >
        Abrir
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
