"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Clock, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createEventAction, deleteEventAction } from "@/lib/actions/workspace"
import { readUserLocalData, writeUserLocalData } from "@/lib/workspace/local-store"
import type {
  EventCategory,
  StorageMode,
  WorkspaceEvent,
} from "@/lib/workspace/types"
import { cn } from "@/lib/utils"

interface CalendarToolProps {
  userId: string
  storageMode: StorageMode
  initialEvents: WorkspaceEvent[]
}

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

const CATEGORY_COLORS: Record<EventCategory, string> = {
  trabajo: "bg-brand-violet",
  personal: "bg-emerald-500",
  entrega: "bg-destructive",
  recordatorio: "bg-brand-cyan",
}

const CATEGORY_LABELS: Record<EventCategory, string> = {
  trabajo: "Trabajo",
  personal: "Personal",
  entrega: "Entrega",
  recordatorio: "Recordatorio",
}

function toIsoDate(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function CalendarTool({
  userId,
  storageMode,
  initialEvents,
}: CalendarToolProps) {
  const todayIso = useMemo(() => toIsoDate(new Date()), [])
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(todayIso)
  const [events, setEvents] = useState<WorkspaceEvent[]>(initialEvents)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [eventTime, setEventTime] = useState("")
  const [category, setCategory] = useState<EventCategory>("trabajo")

  useEffect(() => {
    if (storageMode === "local") {
      setEvents(readUserLocalData<WorkspaceEvent[]>(userId, "events", []))
    }
  }, [storageMode, userId])

  function saveLocal(next: WorkspaceEvent[]) {
    const sorted = [...next].sort((a, b) =>
      `${a.eventDate} ${a.eventTime ?? ""}`.localeCompare(
        `${b.eventDate} ${b.eventTime ?? ""}`
      )
    )
    setEvents(sorted)
    writeUserLocalData(userId, "events", sorted)
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    if (!title.trim()) return

    if (storageMode === "local") {
      const created: WorkspaceEvent = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        eventDate: selectedDate,
        eventTime: eventTime || null,
        category,
      }
      saveLocal([...events, created])
      setTitle("")
      setDescription("")
      setEventTime("")
      toast.success("Evento agendado.")
      return
    }

    setSaving(true)
    const res = await createEventAction({
      title,
      description,
      eventDate: selectedDate,
      eventTime: eventTime || null,
      category,
    })
    setSaving(false)

    if (!res.ok || !res.data) {
      toast.error(res.error ?? "No se pudo guardar el evento.")
      return
    }
    setEvents((prev) =>
      [...prev, res.data!].sort((a, b) =>
        `${a.eventDate} ${a.eventTime ?? ""}`.localeCompare(
          `${b.eventDate} ${b.eventTime ?? ""}`
        )
      )
    )
    setTitle("")
    setDescription("")
    setEventTime("")
    toast.success("Evento guardado en tu cuenta.")
  }

  async function handleDelete(id: string) {
    const next = events.filter((e) => e.id !== id)
    if (storageMode === "local") {
      saveLocal(next)
      toast.info("Evento eliminado.")
      return
    }
    setEvents(next)
    const res = await deleteEventAction(id)
    if (!res.ok) toast.error(res.error ?? "No se pudo eliminar el evento.")
    else toast.info("Evento eliminado.")
  }

  const eventsByDate = useMemo(() => {
    const map = new Map<string, WorkspaceEvent[]>()
    for (const item of events) {
      const list = map.get(item.eventDate) ?? []
      list.push(item)
      map.set(item.eventDate, list)
    }
    return map
  }, [events])

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear()
    const month = viewMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const startOffset = (firstDay.getDay() + 6) % 7 // Lunes = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = []
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const d = new Date(year, month, -i)
      cells.push({ iso: toIsoDate(d), day: d.getDate(), inMonth: false })
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const d = new Date(year, month, day)
      cells.push({ iso: toIsoDate(d), day, inMonth: true })
    }
    while (cells.length % 7 !== 0) {
      const d = new Date(year, month + 1, cells.length - startOffset - daysInMonth + 1)
      cells.push({ iso: toIsoDate(d), day: d.getDate(), inMonth: false })
    }
    return cells
  }, [viewMonth])

  const monthLabel = new Intl.DateTimeFormat("es-MX", {
    month: "long",
    year: "numeric",
  }).format(viewMonth)

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? []

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]">
      <GlassPanel className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold capitalize">{monthLabel}</h2>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                const now = new Date()
                setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1))
                setSelectedDate(todayIso)
              }}
            >
              Hoy
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Mes anterior"
              onClick={() =>
                setViewMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                )
              }
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Mes siguiente"
              onClick={() =>
                setViewMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                )
              }
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell) => {
            const dayEvents = eventsByDate.get(cell.iso) ?? []
            const isToday = cell.iso === todayIso
            const isSelected = cell.iso === selectedDate
            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(cell.iso)}
                className={cn(
                  "flex min-h-16 flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors sm:min-h-20",
                  !cell.inMonth && "opacity-40",
                  isSelected
                    ? "border-emerald-500/60 bg-emerald-500/15"
                    : "border-foreground/10 bg-foreground/[0.02] hover:border-foreground/25"
                )}
              >
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full font-mono text-xs",
                    isToday && "bg-brand-violet font-semibold text-white"
                  )}
                >
                  {cell.day}
                </span>

                {dayEvents.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className={cn(
                          "size-2 rounded-full",
                          CATEGORY_COLORS[ev.category]
                        )}
                      />
                    ))}
                    {dayEvents.length > 3 && (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        +{dayEvents.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </GlassPanel>

      <div className="space-y-4">
        <GlassPanel className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Agenda · {selectedDate}</h2>
            <Badge variant="secondary">{selectedDayEvents.length}</Badge>
          </div>

          {selectedDayEvents.length === 0 ? (
            <p className="rounded-xl border border-dashed border-foreground/10 p-5 text-center text-xs text-muted-foreground">
              Sin eventos para esta fecha.
            </p>
          ) : (
            <ul className="space-y-2">
              {selectedDayEvents.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-foreground/10 bg-foreground/[0.02] p-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-2.5 shrink-0 rounded-full",
                          CATEGORY_COLORS[ev.category]
                        )}
                      />
                      <span className="text-sm font-medium">{ev.title}</span>
                    </div>
                    {ev.description && (
                      <p className="text-xs text-muted-foreground">
                        {ev.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span>{CATEGORY_LABELS[ev.category]}</span>
                      {ev.eventTime && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="size-3" />
                          {ev.eventTime}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => void handleDelete(ev.id)}
                    aria-label={`Eliminar ${ev.title}`}
                  >
                    <Trash2 className="size-3.5 text-muted-foreground" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </GlassPanel>

        <GlassPanel className="p-5">
          <form onSubmit={handleCreate} className="space-y-3.5">
            <h3 className="text-sm font-semibold">
              Añadir evento en {selectedDate}
            </h3>

            <div className="space-y-1.5">
              <Label htmlFor="ev-title" className="text-xs">
                Título
              </Label>
              <Input
                id="ev-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Reunión de revisión"
                className="h-9"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ev-time" className="text-xs">
                  Hora (opcional)
                </Label>
                <Input
                  id="ev-time"
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ev-cat" className="text-xs">
                  Categoría
                </Label>
                <select
                  id="ev-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EventCategory)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-2 text-xs outline-none"
                >
                  <option value="trabajo">Trabajo</option>
                  <option value="personal">Personal</option>
                  <option value="entrega">Entrega</option>
                  <option value="recordatorio">Recordatorio</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ev-desc" className="text-xs">
                Nota breve
              </Label>
              <Input
                id="ev-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enlace o detalle adicional"
                className="h-9"
              />
            </div>

            <Button type="submit" disabled={saving} className="w-full gap-1.5">
              <Plus className="size-4" />
              {saving ? "Guardando..." : "Guardar evento"}
            </Button>
          </form>
        </GlassPanel>
      </div>
    </div>
  )
}
