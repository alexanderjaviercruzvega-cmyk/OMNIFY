import type { Metadata } from "next"

import { StopwatchTool } from "@/components/web-tools/stopwatch-tool"
import { ToolPageShell } from "@/components/web-tools/tool-page-shell"

export const metadata: Metadata = {
  title: "Cronómetro",
}

export default function StopwatchPage() {
  return (
    <ToolPageShell toolId="stopwatch">
      <StopwatchTool />
    </ToolPageShell>
  )
}
