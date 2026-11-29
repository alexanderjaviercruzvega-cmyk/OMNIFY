import type { Metadata } from "next"

import { QrGeneratorTool } from "@/components/web-tools/qr-generator-tool"
import { ToolPageShell } from "@/components/web-tools/tool-page-shell"

export const metadata: Metadata = {
  title: "Generador de códigos QR",
}

export default function QrGeneratorPage() {
  return (
    <ToolPageShell toolId="qr-generator">
      <QrGeneratorTool />
    </ToolPageShell>
  )
}
