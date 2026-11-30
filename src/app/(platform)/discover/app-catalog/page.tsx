import type { Metadata } from "next"

import { AppCatalogTool } from "@/components/discover/app-catalog-tool"
import { DiscoverToolShell } from "@/components/discover/discover-tool-shell"

export const metadata: Metadata = {
  title: "Catálogo de aplicaciones",
}

export default function AppCatalogPage() {
  return (
    <DiscoverToolShell toolId="app-catalog">
      <AppCatalogTool />
    </DiscoverToolShell>
  )
}
