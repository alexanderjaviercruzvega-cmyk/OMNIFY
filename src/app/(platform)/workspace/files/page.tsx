import type { Metadata } from "next"

import { FilesTool } from "@/components/workspace/files-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceFiles,
  fetchWorkspaceFolders,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Archivos",
}

export default async function FilesPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string }>
}) {
  const params = await searchParams
  const { userId } = await requireWorkspaceUser()
  const [filesRes, foldersRes] = await Promise.all([
    fetchWorkspaceFiles(userId),
    fetchWorkspaceFolders(userId),
  ])

  return (
    <WorkspaceToolShell toolId="files" storageMode={filesRes.mode}>
      <FilesTool
        userId={userId}
        storageMode={filesRes.mode}
        initialFiles={filesRes.items}
        initialFolders={foldersRes.items}
        initialFolderFilter={params.folder ?? ""}
      />
    </WorkspaceToolShell>
  )
}
