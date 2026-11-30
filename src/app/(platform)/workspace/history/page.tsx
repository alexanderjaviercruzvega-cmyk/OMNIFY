import type { Metadata } from "next"

import { HistoryTool } from "@/components/workspace/history-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceNotes,
  fetchWorkspaceProjects,
  fetchWorkspaceTasks,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Historial",
}

export default async function HistoryPage() {
  const { userId, email } = await requireWorkspaceUser()

  const [projectsRes, tasksRes, notesRes] = await Promise.all([
    fetchWorkspaceProjects(userId),
    fetchWorkspaceTasks(userId),
    fetchWorkspaceNotes(userId),
  ])

  const recentWorkspaceItems = [
    ...projectsRes.items.map((item) => ({
      id: `project-${item.id}`,
      kind: "Proyecto" as const,
      title: item.name,
      href: "/workspace/projects",
      date: item.createdAt,
    })),
    ...tasksRes.items.map((item) => ({
      id: `task-${item.id}`,
      kind: "Tarea" as const,
      title: item.title,
      href: "/workspace/tasks",
      date: item.createdAt,
    })),
    ...notesRes.items.map((item) => ({
      id: `note-${item.id}`,
      kind: "Nota" as const,
      title: item.title,
      href: "/workspace/notes",
      date: item.updatedAt,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)

  const storageMode =
    projectsRes.mode === "supabase" ||
    tasksRes.mode === "supabase" ||
    notesRes.mode === "supabase"
      ? "supabase"
      : "local"

  return (
    <WorkspaceToolShell toolId="history" storageMode={storageMode}>
      <HistoryTool
        userKey={email || "user"}
        recentWorkspaceItems={recentWorkspaceItems}
      />
    </WorkspaceToolShell>
  )
}
