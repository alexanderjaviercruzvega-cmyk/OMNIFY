import type { Metadata } from "next"

import { GuidesTool } from "@/components/learning/guides-tool"
import { LearningToolShell } from "@/components/learning/learning-tool-shell"

export const metadata: Metadata = {
  title: "Guías",
}

export default function GuidesPage() {
  return (
    <LearningToolShell toolId="guides">
      <GuidesTool />
    </LearningToolShell>
  )
}
