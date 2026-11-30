"use client"

import { useMemo, useRef, useState } from "react"
import {
  Bell,
  Bookmark,
  Braces,
  Calendar,
  Camera,
  Check,
  Cloud,
  Code2,
  Compass,
  Copy,
  Cpu,
  Database,
  Download,
  FileCode,
  FileText,
  Folder,
  Globe,
  Heart,
  Home,
  Image,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Lock,
  Mail,
  MessageSquare,
  Music,
  Palette,
  Play,
  Plus,
  Rocket,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  Trash2,
  Upload,
  User,
  Video,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface IconEntry {
  name: string
  category: "Interfaz" | "Desarrollo" | "Diseño" | "Comunicación" | "Archivos"
  Icon: LucideIcon
}

const ICON_CATALOG: IconEntry[] = [
  { name: "Sparkles", category: "Interfaz", Icon: Sparkles },
  { name: "LayoutDashboard", category: "Interfaz", Icon: LayoutDashboard },
  { name: "Home", category: "Interfaz", Icon: Home },
  { name: "Search", category: "Interfaz", Icon: Search },
  { name: "Settings", category: "Interfaz", Icon: Settings },
  { name: "Bell", category: "Interfaz", Icon: Bell },
  { name: "Star", category: "Interfaz", Icon: Star },
  { name: "Heart", category: "Interfaz", Icon: Heart },
  { name: "Bookmark", category: "Interfaz", Icon: Bookmark },
  { name: "Check", category: "Interfaz", Icon: Check },
  { name: "Plus", category: "Interfaz", Icon: Plus },
  { name: "Trash2", category: "Interfaz", Icon: Trash2 },
  { name: "Compass", category: "Interfaz", Icon: Compass },
  { name: "Rocket", category: "Interfaz", Icon: Rocket },
  { name: "Zap", category: "Interfaz", Icon: Zap },
  { name: "ShieldCheck", category: "Interfaz", Icon: ShieldCheck },
  { name: "Lock", category: "Interfaz", Icon: Lock },
  { name: "KeyRound", category: "Interfaz", Icon: KeyRound },
  { name: "Code2", category: "Desarrollo", Icon: Code2 },
  { name: "Terminal", category: "Desarrollo", Icon: Terminal },
  { name: "Braces", category: "Desarrollo", Icon: Braces },
  { name: "Database", category: "Desarrollo", Icon: Database },
  { name: "Cpu", category: "Desarrollo", Icon: Cpu },
  { name: "Cloud", category: "Desarrollo", Icon: Cloud },
  { name: "Globe", category: "Desarrollo", Icon: Globe },
  { name: "Wifi", category: "Desarrollo", Icon: Wifi },
  { name: "Wrench", category: "Desarrollo", Icon: Wrench },
  { name: "FileCode", category: "Desarrollo", Icon: FileCode },
  { name: "Palette", category: "Diseño", Icon: Palette },
  { name: "Layers", category: "Diseño", Icon: Layers },
  { name: "Image", category: "Diseño", Icon: Image },
  { name: "Camera", category: "Diseño", Icon: Camera },
  { name: "Video", category: "Diseño", Icon: Video },
  { name: "Music", category: "Diseño", Icon: Music },
  { name: "Play", category: "Diseño", Icon: Play },
  { name: "Lightbulb", category: "Diseño", Icon: Lightbulb },
  { name: "Mail", category: "Comunicación", Icon: Mail },
  { name: "MessageSquare", category: "Comunicación", Icon: MessageSquare },
  { name: "Share2", category: "Comunicación", Icon: Share2 },
  { name: "User", category: "Comunicación", Icon: User },
  { name: "Folder", category: "Archivos", Icon: Folder },
  { name: "FileText", category: "Archivos", Icon: FileText },
  { name: "Calendar", category: "Archivos", Icon: Calendar },
  { name: "Upload", category: "Archivos", Icon: Upload },
  { name: "Download", category: "Archivos", Icon: Download },
]

export function IconsTool() {
  const previewRef = useRef<HTMLDivElement>(null)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<IconEntry["category"] | "Todos">(
    "Todos"
  )
  const [selectedName, setSelectedName] = useState(ICON_CATALOG[0].name)
  const [size, setSize] = useState(28)
  const [strokeWidth, setStrokeWidth] = useState(2)
  const [color, setColor] = useState("#8b5cf6")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ICON_CATALOG.filter((item) => {
      if (category !== "Todos" && item.category !== category) return false
      if (!q) return true
      return `${item.name} ${item.category}`.toLowerCase().includes(q)
    })
  }, [category, search])

  const selected =
    ICON_CATALOG.find((item) => item.name === selectedName) ?? ICON_CATALOG[0]
  const SelectedIcon = selected.Icon

  function readSvgMarkup(): string {
    const svg = previewRef.current?.querySelector("svg")
    if (!svg) return ""
    return svg.outerHTML
  }

  async function copyJsx() {
    const jsx = `<${selected.name} size={${size}} strokeWidth={${strokeWidth}} color="${color}" />`
    await navigator.clipboard.writeText(jsx)
    toast.success("Código JSX copiado.")
  }

  async function copySvg() {
    const markup = readSvgMarkup()
    if (!markup) return
    await navigator.clipboard.writeText(markup)
    toast.success("SVG copiado al portapapeles.")
  }

  function downloadSvg() {
    const markup = readSvgMarkup()
    if (!markup) return
    const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${selected.name.toLowerCase()}.svg`
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Icono ${selected.name}.svg descargado.`)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.95fr)]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              ["Todos", "Interfaz", "Desarrollo", "Diseño", "Comunicación", "Archivos"] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                  category === cat
                    ? "border-pink-500/45 bg-pink-500/15 text-foreground"
                    : "border-foreground/10 text-muted-foreground hover:text-foreground"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar icono..."
              className="h-9 pl-8 text-xs"
            />
          </div>
        </div>

        <GlassPanel className="p-4">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              Sin iconos que coincidan con «{search}».
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
              {filtered.map((item) => {
                const Icon = item.Icon
                const isActive = item.name === selected.name
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSelectedName(item.name)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border p-3 transition-colors",
                      isActive
                        ? "border-pink-500/50 bg-pink-500/15 text-foreground"
                        : "border-foreground/10 bg-foreground/[0.02] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                    )}
                  >
                    <Icon className="size-5" />
                    <span className="w-full truncate text-center font-mono text-[10px]">
                      {item.name}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </GlassPanel>
      </div>

      <GlassPanel className="h-fit space-y-5 p-5">
        <div>
          <h2 className="font-semibold">{selected.name}</h2>
          <p className="text-xs text-muted-foreground">
            Lucide React · Categoría {selected.category}
          </p>
        </div>

        <div
          ref={previewRef}
          className="flex h-36 items-center justify-center rounded-xl border border-foreground/10 bg-background/70"
        >
          <SelectedIcon size={size} strokeWidth={strokeWidth} color={color} />
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <Label htmlFor="icon-size">Tamaño</Label>
              <span className="font-mono text-muted-foreground">{size} px</span>
            </div>
            <input
              id="icon-size"
              type="range"
              min={16}
              max={64}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-brand-violet"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <Label htmlFor="icon-stroke">Grosor de trazo</Label>
              <span className="font-mono text-muted-foreground">
                {strokeWidth}
              </span>
            </div>
            <input
              id="icon-stroke"
              type="range"
              min={1}
              max={3}
              step={0.25}
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(Number(e.target.value))}
              className="w-full accent-brand-violet"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="icon-color" className="text-xs">
              Color
            </Label>
            <div className="flex items-center gap-2">
              <input
                id="icon-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-lg border border-input bg-transparent p-1"
              />
              <Input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 font-mono text-xs uppercase"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-foreground/10 pt-4">
          <Button
            type="button"
            size="sm"
            onClick={() => void copyJsx()}
            className="gap-1.5"
          >
            <Copy className="size-3.5" />
            Copiar JSX
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void copySvg()}
              className="gap-1.5"
            >
              <Copy className="size-3.5" />
              SVG
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadSvg}
              className="gap-1.5"
            >
              <Download className="size-3.5" />
              Descargar
            </Button>
          </div>
        </div>
      </GlassPanel>
    </div>
  )
}
