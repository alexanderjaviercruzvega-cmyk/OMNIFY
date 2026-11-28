import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "Discover",
}

export default function DiscoverPage() {
  return <SectionOverview id="discover" />
}
