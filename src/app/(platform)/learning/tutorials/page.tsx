import type { Metadata } from "next"

import { LearningToolShell } from "@/components/learning/learning-tool-shell"
import { TutorialsTool } from "@/components/learning/tutorials-tool"

export const metadata: Metadata = {
  title: "Tutoriales",
}

export default function TutorialsPage() {
  return (
    <LearningToolShell toolId="tutorials">
      <TutorialsTool />
    </LearningToolShell>
  )
}
