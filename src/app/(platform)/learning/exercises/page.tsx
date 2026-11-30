import type { Metadata } from "next"

import { ExercisesTool } from "@/components/learning/exercises-tool"
import { LearningToolShell } from "@/components/learning/learning-tool-shell"

export const metadata: Metadata = {
  title: "Ejercicios",
}

export default function ExercisesPage() {
  return (
    <LearningToolShell toolId="exercises">
      <ExercisesTool />
    </LearningToolShell>
  )
}
