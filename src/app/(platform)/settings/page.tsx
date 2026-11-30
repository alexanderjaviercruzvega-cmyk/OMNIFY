import type { Metadata } from "next"

import { SettingsPanel } from "@/components/settings/settings-panel"

export const metadata: Metadata = {
  title: "Configuración",
}

/** Preferencias visuales, idioma, notificaciones y acceso a cuenta. */
export default function SettingsPage() {
  return <SettingsPanel />
}
