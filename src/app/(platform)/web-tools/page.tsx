import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "Web Tools",
}

export default function WebToolsPage() {
  return <SectionOverview id="web-tools" />
}
