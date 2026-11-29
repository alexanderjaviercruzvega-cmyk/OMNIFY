import type { Metadata } from "next"

import { CssEditorTool } from "@/components/developer-hub/css-editor-tool"
import { DevToolPageShell } from "@/components/developer-hub/dev-tool-page-shell"

export const metadata: Metadata = {
  title: "Editor CSS",
}

export default function CssEditorPage() {
  return (
    <DevToolPageShell toolId="css-editor">
      <CssEditorTool />
    </DevToolPageShell>
  )
}
