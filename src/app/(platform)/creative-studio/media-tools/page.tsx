import type { Metadata } from "next"

import { CreativeToolPageShell } from "@/components/creative-studio/creative-tool-page-shell"
import { MediaToolsTool } from "@/components/creative-studio/media-tools-tool"

export const metadata: Metadata = {
  title: "Herramientas multimedia",
}

export default function MediaToolsPage() {
  return (
    <CreativeToolPageShell toolId="media-tools">
      <MediaToolsTool />
    </CreativeToolPageShell>
  )
}
