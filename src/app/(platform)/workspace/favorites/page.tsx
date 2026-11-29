import type { Metadata } from "next"

import { FavoritesTool } from "@/components/workspace/favorites-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceFavorites,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Favoritos",
}

export default async function FavoritesPage() {
  const { userId } = await requireWorkspaceUser()
  const { mode, toolIds } = await fetchWorkspaceFavorites(userId)

  return (
    <WorkspaceToolShell toolId="favorites" storageMode={mode}>
      <FavoritesTool
        userId={userId}
        storageMode={mode}
        initialFavoriteIds={toolIds}
      />
    </WorkspaceToolShell>
  )
}
