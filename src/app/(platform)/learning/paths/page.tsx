import type { Metadata } from "next"

import { LearningPathsTool } from "@/components/learning/learning-paths-tool"
import { LearningToolShell } from "@/components/learning/learning-tool-shell"

export const metadata: Metadata = {
  title: "Rutas de aprendizaje",
}

export default function LearningPathsPage() {
  return (
    <LearningToolShell toolId="learning-paths">
      <LearningPathsTool />
    </LearningToolShell>
  )
}
