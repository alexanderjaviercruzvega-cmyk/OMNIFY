import type { Metadata } from "next"

import { BannerCreatorTool } from "@/components/creative-studio/banner-creator-tool"
import { CreativeToolPageShell } from "@/components/creative-studio/creative-tool-page-shell"

export const metadata: Metadata = {
  title: "Creador de banners",
}

export default function BannerCreatorPage() {
  return (
    <CreativeToolPageShell toolId="banner-creator">
      <BannerCreatorTool />
    </CreativeToolPageShell>
  )
}
