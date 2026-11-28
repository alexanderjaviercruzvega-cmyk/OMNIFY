import { PlatformShell } from "@/components/layout/platform-shell"

/**
 * Layout del área interna de la plataforma.
 * Aplica el armazón común (menú lateral, barra superior y fondo) a todas
 * las páginas de secciones, panel y configuración.
 */
export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <PlatformShell>{children}</PlatformShell>
}
