import type { Metadata } from "next"

import { CalendarTool } from "@/components/workspace/calendar-tool"
import { WorkspaceToolShell } from "@/components/workspace/workspace-tool-shell"
import {
  fetchWorkspaceEvents,
  requireWorkspaceUser,
} from "@/lib/workspace/queries"

export const metadata: Metadata = {
  title: "Calendario",
}

export default async function CalendarPage() {
  const { userId } = await requireWorkspaceUser()
  const { mode, items } = await fetchWorkspaceEvents(userId)

  return (
    <WorkspaceToolShell toolId="calendar" storageMode={mode}>
      <CalendarTool userId={userId} storageMode={mode} initialEvents={items} />
    </WorkspaceToolShell>
  )
}
