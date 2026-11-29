import type { Metadata } from "next"

import { ToolPageShell } from "@/components/web-tools/tool-page-shell"
import { WordCounterTool } from "@/components/web-tools/word-counter-tool"

export const metadata: Metadata = {
  title: "Contador de palabras",
}

export default function WordCounterPage() {
  return (
    <ToolPageShell toolId="word-counter">
      <WordCounterTool />
    </ToolPageShell>
  )
}
