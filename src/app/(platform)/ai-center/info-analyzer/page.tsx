import type { Metadata } from "next"

import { AiToolShell } from "@/components/ai-center/ai-tool-shell"
import { InfoAnalyzerTool } from "@/components/ai-center/info-analyzer-tool"
import { getAiProviderStatus } from "@/lib/ai/provider"

export const metadata: Metadata = {
  title: "Analizador de información",
}

export default function InfoAnalyzerPage() {
  const providerStatus = getAiProviderStatus()

  return (
    <AiToolShell toolId="info-analyzer" providerStatus={providerStatus}>
      <InfoAnalyzerTool />
    </AiToolShell>
  )
}
