import type { Metadata } from "next"

import { ToolPageShell } from "@/components/web-tools/tool-page-shell"
import { UnitConverterTool } from "@/components/web-tools/unit-converter-tool"

export const metadata: Metadata = {
  title: "Conversores de unidades",
}

export default function UnitConverterPage() {
  return (
    <ToolPageShell toolId="unit-converter">
      <UnitConverterTool />
    </ToolPageShell>
  )
}
