import type { Metadata } from "next"

import { AiAssistantTool } from "@/components/ai-center/ai-assistant-tool"
import { AiToolShell } from "@/components/ai-center/ai-tool-shell"
import { getAiProviderStatus } from "@/lib/ai/provider"

export const metadata: Metadata = {
  title: "Asistente inteligente",
}

export default function AiAssistantPage() {
  const providerStatus = getAiProviderStatus()

  return (
    <AiToolShell toolId="ai-assistant" providerStatus={providerStatus}>
      <AiAssistantTool configured={providerStatus.configured} />
    </AiToolShell>
  )
}
