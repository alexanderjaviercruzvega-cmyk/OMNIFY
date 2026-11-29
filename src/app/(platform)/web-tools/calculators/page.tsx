import type { Metadata } from "next"

import { CalculatorTool } from "@/components/web-tools/calculator-tool"
import { ToolPageShell } from "@/components/web-tools/tool-page-shell"

export const metadata: Metadata = {
  title: "Calculadoras",
}

export default function CalculatorsPage() {
  return (
    <ToolPageShell toolId="calculators">
      <CalculatorTool />
    </ToolPageShell>
  )
}
