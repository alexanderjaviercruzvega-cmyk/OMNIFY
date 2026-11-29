import type { Metadata } from "next"

import { TasksTool } from "@/components/workspace/tasks-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceProjects,
  fetchWorkspaceTasks,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Tareas",
}

export default async function TasksPage() {
  const { userId } = await requireWorkspaceUser()
  const [tasksRes, projectsRes] = await Promise.all([
    fetchWorkspaceTasks(userId),
    fetchWorkspaceProjects(userId),
  ])

  return (
    <WorkspaceToolShell toolId="tasks" storageMode={tasksRes.mode}>
      <TasksTool
        userId={userId}
        storageMode={tasksRes.mode}
        initialTasks={tasksRes.items}
        initialProjects={projectsRes.items}
      />
    </WorkspaceToolShell>
  )
}
