import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "Developer Hub",
}

export default function DeveloperHubPage() {
  return <SectionOverview id="developer-hub" />
}
