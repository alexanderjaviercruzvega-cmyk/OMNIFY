import type { Metadata } from "next"

import { DiscoverToolShell } from "@/components/discover/discover-tool-shell"
import { IconsTool } from "@/components/discover/icons-tool"

export const metadata: Metadata = {
  title: "Iconos",
}

export default function IconsPage() {
  return (
    <DiscoverToolShell
      toolId="icons"
      badgeLabel="Lucide Icons · SVG y JSX reales"
    >
      <IconsTool />
    </DiscoverToolShell>
  )
}
