import type { Metadata } from "next"

import { FoldersTool } from "@/components/workspace/folders-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceFiles,
  fetchWorkspaceFolders,
  fetchWorkspaceNotes,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Carpetas",
}

export default async function FoldersPage() {
  const { userId } = await requireWorkspaceUser()
  const [foldersRes, notesRes, filesRes] = await Promise.all([
    fetchWorkspaceFolders(userId),
    fetchWorkspaceNotes(userId),
    fetchWorkspaceFiles(userId),
  ])

  return (
    <WorkspaceToolShell toolId="folders" storageMode={foldersRes.mode}>
      <FoldersTool
        userId={userId}
        storageMode={foldersRes.mode}
        initialFolders={foldersRes.items}
        initialNotes={notesRes.items}
        initialFiles={filesRes.items}
      />
    </WorkspaceToolShell>
  )
}
