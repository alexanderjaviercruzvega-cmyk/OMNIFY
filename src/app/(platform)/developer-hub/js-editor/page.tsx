import type { Metadata } from "next"

import { DevToolPageShell } from "@/components/developer-hub/dev-tool-page-shell"
import { JsEditorTool } from "@/components/developer-hub/js-editor-tool"

export const metadata: Metadata = {
  title: "Editor JavaScript",
}

export default function JsEditorPage() {
  return (
    <DevToolPageShell toolId="js-editor">
      <JsEditorTool />
    </DevToolPageShell>
  )
}
