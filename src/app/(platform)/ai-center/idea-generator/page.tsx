import type { Metadata } from "next"

import { AiToolShell } from "@/components/ai-center/ai-tool-shell"
import { IdeaGeneratorTool } from "@/components/ai-center/idea-generator-tool"
import { getAiProviderStatus } from "@/lib/ai/provider"

export const metadata: Metadata = {
  title: "Generador de ideas y textos",
}

export default function IdeaGeneratorPage() {
  const providerStatus = getAiProviderStatus()

  return (
    <AiToolShell toolId="idea-generator" providerStatus={providerStatus}>
      <IdeaGeneratorTool />
    </AiToolShell>
  )
}
