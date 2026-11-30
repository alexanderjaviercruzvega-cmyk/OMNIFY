import type { Metadata } from "next"

import { DiscoverToolShell } from "@/components/discover/discover-tool-shell"
import { TemplatesTool } from "@/components/discover/templates-tool"

export const metadata: Metadata = {
  title: "Plantillas",
}

export default function TemplatesPage() {
  return (
    <DiscoverToolShell toolId="templates">
      <TemplatesTool />
    </DiscoverToolShell>
  )
}
