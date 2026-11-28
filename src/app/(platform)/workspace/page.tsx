import type { Metadata } from "next"

import { SectionOverview } from "@/components/shared/section-overview"

export const metadata: Metadata = {
  title: "My Workspace",
}

export default function WorkspacePage() {
  return <SectionOverview id="workspace" />
}
