import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "Creative Studio",
}

export default function CreativeStudioPage() {
  return <SectionOverview id="creative-studio" />
}
