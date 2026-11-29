import type { Metadata } from "next"

import { NotesTool } from "@/components/workspace/notes-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceFolders,
  fetchWorkspaceNotes,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Notas",
}

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string }>
}) {
  const params = await searchParams
  const { userId } = await requireWorkspaceUser()
  const [notesRes, foldersRes] = await Promise.all([
    fetchWorkspaceNotes(userId),
    fetchWorkspaceFolders(userId),
  ])

  return (
    <WorkspaceToolShell toolId="notes" storageMode={notesRes.mode}>
      <NotesTool
        userId={userId}
        storageMode={notesRes.mode}
        initialNotes={notesRes.items}
        initialFolders={foldersRes.items}
        initialFolderFilter={params.folder ?? ""}
      />
    </WorkspaceToolShell>
  )
}
