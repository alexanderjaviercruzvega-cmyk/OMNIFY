import type { Metadata } from "next"

import { PasswordGeneratorTool } from "@/components/web-tools/password-generator-tool"
import { ToolPageShell } from "@/components/web-tools/tool-page-shell"

export const metadata: Metadata = {
  title: "Generador de contraseñas",
}

export default function PasswordGeneratorPage() {
  return (
    <ToolPageShell toolId="password-generator">
      <PasswordGeneratorTool />
    </ToolPageShell>
  )
}
