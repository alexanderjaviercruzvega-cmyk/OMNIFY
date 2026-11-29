import type { Metadata } from "next"

import { DevToolPageShell } from "@/components/developer-hub/dev-tool-page-shell"
import { SnippetGeneratorTool } from "@/components/developer-hub/snippet-generator-tool"

export const metadata: Metadata = {
  title: "Generador de fragmentos",
}

export default function SnippetGeneratorPage() {
  return (
    <DevToolPageShell toolId="snippet-generator">
      <SnippetGeneratorTool />
    </DevToolPageShell>
  )
}
