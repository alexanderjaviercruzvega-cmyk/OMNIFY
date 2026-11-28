import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "AI Center",
}

export default function AiCenterPage() {
  return <SectionOverview id="ai-center" />
}
