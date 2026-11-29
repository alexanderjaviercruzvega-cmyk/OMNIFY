import type { Metadata } from "next"

import { CreativeToolPageShell } from "@/components/creative-studio/creative-tool-page-shell"
import { PaletteGeneratorTool } from "@/components/creative-studio/palette-generator-tool"

export const metadata: Metadata = {
  title: "Generador de paletas",
}

export default function PaletteGeneratorPage() {
  return (
    <CreativeToolPageShell toolId="palette-generator">
      <PaletteGeneratorTool />
    </CreativeToolPageShell>
  )
}
