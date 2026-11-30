import type { Metadata } from "next"

import { DigitalResourcesTool } from "@/components/discover/digital-resources-tool"
import { DiscoverToolShell } from "@/components/discover/discover-tool-shell"

export const metadata: Metadata = {
  title: "Recursos digitales",
}

export default function DigitalResourcesPage() {
  return (
    <DiscoverToolShell toolId="digital-resources">
      <DigitalResourcesTool />
    </DiscoverToolShell>
  )
}
