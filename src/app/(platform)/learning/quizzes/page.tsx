import type { Metadata } from "next"

import { LearningToolShell } from "@/components/learning/learning-tool-shell"
import { QuizzesTool } from "@/components/learning/quizzes-tool"

export const metadata: Metadata = {
  title: "Cuestionarios",
}

export default function QuizzesPage() {
  return (
    <LearningToolShell toolId="quizzes">
      <QuizzesTool />
    </LearningToolShell>
  )
}
