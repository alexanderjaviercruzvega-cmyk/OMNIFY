"use client"

import { useEffect, useRef, useState } from "react"
import { Camera, Download, FileAudio, ImageIcon, Upload, Video } from "lucide-react"
import { toast } from "sonner"

import { GlassPanel } from "@/components/shared/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { downloadCanvas } from "@/lib/creative-studio/canvas-export"
import { formatBytes } from "@/lib/workspace/local-store"

type MediaTab = "image" | "video" | "audio"

export function MediaToolsTool() {
  const [tab, setTab] = useState<MediaTab>("image")

  // Imagen: compresor / conversor
  const imgInputRef = useRef<HTMLInputElement>(null)
  const [imgSrc, setImgSrc] = useState<HTMLImageElement | null>(null)
  const [imgName, setImgName] = useState("imagen")
  const [origImgBytes, setOrigImgBytes] = useState(0)
  const [outImgUrl, setOutImgUrl] = useState("")
  const [outImgBytes, setOutImgBytes] = useState(0)
  const [outFormat, setOutFormat] = useState<"webp" | "jpeg" | "png">("webp")
  const [quality, setQuality] = useState(82)
  const [maxWidth, setMaxWidth] = useState(1600)

  // Vídeo: extractor de fotogramas
  const videoInputRef = useRef<HTMLInputElement>(null)
  const videoElRef = useRef<HTMLVideoElement>(null)
  const [videoUrl, setVideoUrl] = useState("")
  const [capturedFrameUrl, setCapturedFrameUrl] = useState("")

  // Audio: inspector y forma de onda
  const audioInputRef = useRef<HTMLInputElement>(null)
  const waveCanvasRef = useRef<HTMLCanvasElement>(null)
  const [audioUrl, setAudioUrl] = useState("")
  const [audioMeta, setAudioMeta] = useState<{
    name: string
    duration: number
    sampleRate: number
    channels: number
    size: number
  } | null>(null)

  useEffect(() => {
    if (!imgSrc) return
    const ratio =
      imgSrc.naturalWidth > maxWidth ? maxWidth / imgSrc.naturalWidth : 1
    const w = Math.max(1, Math.round(imgSrc.naturalWidth * ratio))
    const h = Math.max(1, Math.round(imgSrc.naturalHeight * ratio))

    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.drawImage(imgSrc, 0, 0, w, h)

    const mime =
      outFormat === "webp"
        ? "image/webp"
        : outFormat === "jpeg"
          ? "image/jpeg"
          : "image/png"
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        setOutImgBytes(blob.size)
        setOutImgUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev)
          return URL.createObjectURL(blob)
        })
      },
      mime,
      quality / 100
    )
  }, [imgSrc, maxWidth, outFormat, quality])

  function handleImageSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setOrigImgBytes(file.size)
    setImgName(file.name.replace(/\.[^.]+$/, "") || "imagen")
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        setImgSrc(img)
        setMaxWidth(Math.min(1920, img.naturalWidth))
        toast.success(`Imagen "${file.name}" lista para optimizar.`)
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
    event.target.value = ""
  }

  function handleVideoSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setCapturedFrameUrl("")
    setVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
    toast.success(`Vídeo "${file.name}" cargado.`)
    event.target.value = ""
  }

  function captureVideoFrame() {
    const video = videoElRef.current
    if (!video || video.videoWidth === 0) {
      toast.info("Carga un vídeo y espera a que muestre un fotograma.")
      return
    }
    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    setCapturedFrameUrl(canvas.toDataURL("image/png"))
    toast.success(`Fotograma capturado (${canvas.width}×${canvas.height} px).`)
  }

  async function handleAudioSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ""

    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer())
      setAudioMeta({
        name: file.name,
        duration: buffer.duration,
        sampleRate: buffer.sampleRate,
        channels: buffer.numberOfChannels,
        size: file.size,
      })

      const canvas = waveCanvasRef.current
      if (canvas) {
        const w = 1000
        const h = 240
        canvas.width = w
        canvas.height = h
        const c = canvas.getContext("2d")
        if (c) {
          c.fillStyle = "#070915"
          c.fillRect(0, 0, w, h)
          const channel = buffer.getChannelData(0)
          const step = Math.max(1, Math.floor(channel.length / w))
          const grad = c.createLinearGradient(0, 0, w, 0)
          grad.addColorStop(0, "#8b5cf6")
          grad.addColorStop(0.55, "#3b82f6")
          grad.addColorStop(1, "#22d3ee")
          c.fillStyle = grad

          for (let x = 0; x < w; x += 2) {
            let maxAmp = 0
            for (let i = 0; i < step; i += 1) {
              const sample = Math.abs(channel[x * step + i] ?? 0)
              if (sample > maxAmp) maxAmp = sample
            }
            const barH = Math.max(4, maxAmp * (h - 24))
            c.fillRect(x, (h - barH) / 2, 1.5, barH)
          }
        }
      }
      void ctx.close()
      toast.success("Audio analizado y forma de onda generada.")
    } catch {
      toast.error("No se pudo decodificar ese archivo de audio.")
    }
  }

  const savingsPct =
    origImgBytes > 0
      ? Math.round(((origImgBytes - outImgBytes) / origImgBytes) * 100)
      : 0

  return (
    <div className="space-y-5">
      <Tabs value={tab} onValueChange={(v) => setTab(v as MediaTab)}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="image" className="gap-1.5">
            <ImageIcon className="size-3.5" />
            Compresor de imagen
          </TabsTrigger>
          <TabsTrigger value="video" className="gap-1.5">
            <Video className="size-3.5" />
            Fotogramas de vídeo
          </TabsTrigger>
          <TabsTrigger value="audio" className="gap-1.5">
            <FileAudio className="size-3.5" />
            Inspector de audio
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "image" && (
        <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.9fr)_minmax(0,1.4fr)]">
          <GlassPanel className="space-y-4 p-5">
            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            <Button
              type="button"
              onClick={() => imgInputRef.current?.click()}
              className="w-full gap-1.5"
            >
              <Upload className="size-4" />
              {imgSrc ? "Cambiar imagen" : "Seleccionar imagen"}
            </Button>

            <div className="space-y-1.5">
              <Label htmlFor="media-fmt" className="text-xs">
                Formato de salida
              </Label>
              <select
                id="media-fmt"
                value={outFormat}
                onChange={(e) =>
                  setOutFormat(e.target.value as "webp" | "jpeg" | "png")
                }
                className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none"
              >
                <option value="webp">WebP (máximo ahorro)</option>
                <option value="jpeg">JPEG (compatible)</option>
                <option value="png">PNG (sin pérdida)</option>
              </select>
            </div>

            {outFormat !== "png" && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <Label htmlFor="media-q">Calidad</Label>
                  <span className="font-mono text-muted-foreground">
                    {quality}%
                  </span>
                </div>
                <input
                  id="media-q"
                  type="range"
                  min={15}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-brand-violet"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="media-w" className="text-xs">
                Ancho máximo (px)
              </Label>
              <Input
                id="media-w"
                type="number"
                min={100}
                max={4096}
                value={maxWidth}
                onChange={(e) =>
                  setMaxWidth(Math.max(100, Number(e.target.value) || 100))
                }
                className="h-9 font-mono text-xs"
              />
            </div>

            {imgSrc && (
              <div className="space-y-1 rounded-xl border border-foreground/10 bg-foreground/[0.03] p-3 text-xs">
                <p>Original: {formatBytes(origImgBytes)}</p>
                <p>Optimizada: {formatBytes(outImgBytes)}</p>
                <p className="font-semibold text-emerald-500">
                  {savingsPct >= 0
                    ? `Ahorro: ${savingsPct}%`
                    : `Cambio: +${Math.abs(savingsPct)}%`}
                </p>
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="flex flex-col justify-between gap-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Vista previa optimizada</h2>
              <Button
                type="button"
                size="sm"
                disabled={!outImgUrl}
                onClick={() => {
                  const a = document.createElement("a")
                  a.href = outImgUrl
                  a.download = `${imgName}-optimizada.${outFormat}`
                  a.click()
                }}
                className="gap-1.5"
              >
                <Download className="size-4" />
                Descargar .{outFormat}
              </Button>
            </div>
            <div className="flex min-h-72 flex-1 items-center justify-center rounded-xl border border-foreground/10 bg-[#070915] p-4">
              {outImgUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={outImgUrl}
                  alt="Imagen optimizada"
                  className="max-h-96 max-w-full rounded-lg object-contain"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Elige una imagen para comprimirla y convertirla localmente en tu
                  navegador.
                </p>
              )}
            </div>
          </GlassPanel>
        </div>
      )}

      {tab === "video" && (
        <div className="grid gap-6 xl:grid-cols-2">
          <GlassPanel className="space-y-4 p-5">
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoSelect}
              className="hidden"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => videoInputRef.current?.click()}
                className="gap-1.5"
              >
                <Upload className="size-4" />
                Cargar vídeo local
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!videoUrl}
                onClick={captureVideoFrame}
                className="gap-1.5"
              >
                <Camera className="size-4" />
                Capturar fotograma
              </Button>
            </div>

            {videoUrl ? (
              <video
                ref={videoElRef}
                src={videoUrl}
                controls
                className="max-h-80 w-full rounded-xl bg-black"
              />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-foreground/15 p-6 text-center text-sm text-muted-foreground">
                Carga un archivo MP4 o WebM, busca el segundo exacto y extrae su
                fotograma en PNG.
              </div>
            )}
          </GlassPanel>

          <GlassPanel className="flex flex-col justify-between gap-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Fotograma extraído</h2>
              <Button
                type="button"
                size="sm"
                disabled={!capturedFrameUrl}
                onClick={() => {
                  const a = document.createElement("a")
                  a.href = capturedFrameUrl
                  a.download = "omnify-fotograma.png"
                  a.click()
                }}
                className="gap-1.5"
              >
                <Download className="size-4" />
                Descargar PNG
              </Button>
            </div>
            <div className="flex min-h-64 flex-1 items-center justify-center rounded-xl border border-foreground/10 bg-[#070915] p-4">
              {capturedFrameUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={capturedFrameUrl}
                  alt="Fotograma extraído"
                  className="max-h-80 max-w-full rounded-lg object-contain"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  El fotograma capturado aparecerá aquí listo para descargar.
                </p>
              )}
            </div>
          </GlassPanel>
        </div>
      )}

      {tab === "audio" && (
        <GlassPanel className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                onChange={(e) => void handleAudioSelect(e)}
                className="hidden"
              />
              <Button
                type="button"
                size="sm"
                onClick={() => audioInputRef.current?.click()}
                className="gap-1.5"
              >
                <Upload className="size-4" />
                Cargar archivo de audio
              </Button>
              {audioMeta && (
                <Badge variant="secondary" className="font-mono text-xs">
                  {audioMeta.name}
                </Badge>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!audioMeta}
              onClick={() => {
                if (waveCanvasRef.current) {
                  downloadCanvas(waveCanvasRef.current, "omnify-onda-audio.png")
                  toast.success("Imagen de forma de onda descargada.")
                }
              }}
              className="gap-1.5"
            >
              <Download className="size-4" />
              Descargar onda PNG
            </Button>
          </div>

          {audioMeta && (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
              <div className="rounded-lg border border-foreground/10 p-3">
                <p className="text-[11px] text-muted-foreground">Duración</p>
                <p className="font-mono text-base font-semibold">
                  {audioMeta.duration.toFixed(2)} s
                </p>
              </div>
              <div className="rounded-lg border border-foreground/10 p-3">
                <p className="text-[11px] text-muted-foreground">Frecuencia</p>
                <p className="font-mono text-base font-semibold">
                  {audioMeta.sampleRate} Hz
                </p>
              </div>
              <div className="rounded-lg border border-foreground/10 p-3">
                <p className="text-[11px] text-muted-foreground">Canales</p>
                <p className="font-mono text-base font-semibold">
                  {audioMeta.channels === 1 ? "Mono (1)" : `Estéreo (${audioMeta.channels})`}
                </p>
              </div>
              <div className="rounded-lg border border-foreground/10 p-3">
                <p className="text-[11px] text-muted-foreground">Tamaño</p>
                <p className="font-mono text-base font-semibold">
                  {formatBytes(audioMeta.size)}
                </p>
              </div>
            </div>
          )}

          {audioUrl && <audio src={audioUrl} controls className="w-full" />}

          <div className="overflow-hidden rounded-xl border border-foreground/10 bg-[#070915] p-3">
            <canvas
              ref={waveCanvasRef}
              className="h-44 w-full rounded-lg object-contain"
            />
            {!audioMeta && (
              <p className="py-6 text-center text-xs text-muted-foreground">
                Carga un audio (MP3, WAV, OGG) para inspeccionar sus metadatos y
                visualizar su forma de onda.
              </p>
            )}
          </div>
        </GlassPanel>
      )}
    </div>
  )
}
