import type { Metadata } from "next"

import { DiscoverToolShell } from "@/components/discover/discover-tool-shell"
import { SharedProjectsTool } from "@/components/discover/shared-projects-tool"

export const metadata: Metadata = {
  title: "Proyectos compartidos",
}

export default function SharedProjectsPage() {
  return (
    <DiscoverToolShell
      toolId="shared-projects"
      badgeLabel="Comunidad de demostración · Publicación local"
    >
      <SharedProjectsTool />
    </DiscoverToolShell>
  )
}
