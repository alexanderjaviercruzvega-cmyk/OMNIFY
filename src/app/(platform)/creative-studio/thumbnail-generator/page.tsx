import type { Metadata } from "next"

import { CreativeToolPageShell } from "@/components/creative-studio/creative-tool-page-shell"
import { ThumbnailGeneratorTool } from "@/components/creative-studio/thumbnail-generator-tool"

export const metadata: Metadata = {
  title: "Generador de miniaturas",
}

export default function ThumbnailGeneratorPage() {
  return (
    <CreativeToolPageShell toolId="thumbnail-generator">
      <ThumbnailGeneratorTool />
    </CreativeToolPageShell>
  )
}
