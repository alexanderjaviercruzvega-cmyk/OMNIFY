import type { Metadata } from "next"

import { CodeFormatterTool } from "@/components/developer-hub/code-formatter-tool"
import { DevToolPageShell } from "@/components/developer-hub/dev-tool-page-shell"

export const metadata: Metadata = {
  title: "Formateador de código",
}

export default function CodeFormatterPage() {
  return (
    <DevToolPageShell toolId="code-formatter">
      <CodeFormatterTool />
    </DevToolPageShell>
  )
}
