import type { Metadata } from "next"

import { ProjectsTool } from "@/components/workspace/projects-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceProjects,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Proyectos",
}

export default async function ProjectsPage() {
  const { userId } = await requireWorkspaceUser()
  const { mode, items } = await fetchWorkspaceProjects(userId)

  return (
    <WorkspaceToolShell toolId="projects" storageMode={mode}>
      <ProjectsTool
        userId={userId}
        storageMode={mode}
        initialProjects={items}
      />
    </WorkspaceToolShell>
  )
}
