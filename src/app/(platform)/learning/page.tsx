import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "Learning Hub",
}

export default function LearningPage() {
  return <SectionOverview id="learning" />
}
