import type { Metadata } from "next"

import { DevToolPageShell } from "@/components/developer-hub/dev-tool-page-shell"
import { JsonValidatorTool } from "@/components/developer-hub/json-validator-tool"

export const metadata: Metadata = {
  title: "Validador JSON",
}

export default function JsonValidatorPage() {
  return (
    <DevToolPageShell toolId="json-validator">
      <JsonValidatorTool />
    </DevToolPageShell>
  )
}
