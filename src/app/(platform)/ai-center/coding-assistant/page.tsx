import type { Metadata } from "next"

import { AiToolShell } from "@/components/ai-center/ai-tool-shell"
import { CodingAssistantTool } from "@/components/ai-center/coding-assistant-tool"
import { getAiProviderStatus } from "@/lib/ai/provider"

export const metadata: Metadata = {
  title: "Asistente de programación",
}

export default function CodingAssistantPage() {
  const providerStatus = getAiProviderStatus()

  return (
    <AiToolShell toolId="coding-assistant" providerStatus={providerStatus}>
      <CodingAssistantTool />
    </AiToolShell>
  )
}
