import type { Metadata } from "next"

import { DevToolPageShell } from "@/components/developer-hub/dev-tool-page-shell"
import { HtmlEditorTool } from "@/components/developer-hub/html-editor-tool"

export const metadata: Metadata = {
  title: "Editor HTML",
}

export default function HtmlEditorPage() {
  return (
    <DevToolPageShell toolId="html-editor">
      <HtmlEditorTool />
    </DevToolPageShell>
  )
}
