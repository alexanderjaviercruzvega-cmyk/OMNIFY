import type { Metadata } from "next"

import { TimerTool } from "@/components/web-tools/timer-tool"
import { ToolPageShell } from "@/components/web-tools/tool-page-shell"

export const metadata: Metadata = {
  title: "Temporizador",
}

export default function TimerPage() {
  return (
    <ToolPageShell toolId="timer">
      <TimerTool />
    </ToolPageShell>
  )
}
