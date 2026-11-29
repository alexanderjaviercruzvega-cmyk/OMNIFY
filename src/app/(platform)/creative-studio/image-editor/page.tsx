import type { Metadata } from "next"

import { CreativeToolPageShell } from "@/components/creative-studio/creative-tool-page-shell"
import { ImageEditorTool } from "@/components/creative-studio/image-editor-tool"

export const metadata: Metadata = {
  title: "Editor básico de imágenes",
}

export default function ImageEditorPage() {
  return (
    <CreativeToolPageShell toolId="image-editor">
      <ImageEditorTool />
    </CreativeToolPageShell>
  )
}
