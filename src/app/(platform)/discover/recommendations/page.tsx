import type { Metadata } from "next"

import { DiscoverToolShell } from "@/components/discover/discover-tool-shell"
import { RecommendationsTool } from "@/components/discover/recommendations-tool"

export const metadata: Metadata = {
  title: "Recomendaciones",
}

export default function RecommendationsPage() {
  return (
    <DiscoverToolShell
      toolId="recommendations"
      badgeLabel="Sugerencias de demostración · Según perfil"
    >
      <RecommendationsTool />
    </DiscoverToolShell>
  )
}
