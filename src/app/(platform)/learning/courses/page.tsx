import type { Metadata } from "next"

import { CoursesTool } from "@/components/learning/courses-tool"
import { LearningToolShell } from "@/components/learning/learning-tool-shell"

export const metadata: Metadata = {
  title: "Cursos",
}

export default function CoursesPage() {
  return (
    <LearningToolShell toolId="courses">
      <CoursesTool />
    </LearningToolShell>
  )
}
