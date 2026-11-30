import type { Metadata } from "next"

import { AiToolShell } from "@/components/ai-center/ai-tool-shell"
import { DocSummarizerTool } from "@/components/ai-center/doc-summarizer-tool"
import { getAiProviderStatus } from "@/lib/ai/provider"

export const metadata: Metadata = {
  title: "Resumidor de documentos",
}

export default function DocSummarizerPage() {
  const providerStatus = getAiProviderStatus()

  return (
    <AiToolShell toolId="doc-summarizer" providerStatus={providerStatus}>
      <DocSummarizerTool />
    </AiToolShell>
  )
}
