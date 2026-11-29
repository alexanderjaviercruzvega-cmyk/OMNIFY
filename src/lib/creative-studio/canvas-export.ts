/**
 * Utilidades de dibujo y exportación en Canvas 2D para Creative Studio.
 */

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

export function fillAngledGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angleDeg: number,
  stops: Array<{ offset: number; color: string }>
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  const halfDiag = Math.sqrt(width * width + height * height) / 2
  const cx = width / 2
  const cy = height / 2
  const x0 = cx - Math.cos(rad) * halfDiag
  const y0 = cy - Math.sin(rad) * halfDiag
  const x1 = cx + Math.cos(rad) * halfDiag
  const y1 = cy + Math.sin(rad) * halfDiag

  const gradient = ctx.createLinearGradient(x0, y0, x1, y1)
  for (const stop of stops) {
    gradient.addColorStop(stop.offset, stop.color)
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number
) {
  const imgRatio = image.naturalWidth / image.naturalHeight
  const boxRatio = dWidth / dHeight
  let sx = 0
  let sy = 0
  let sw = image.naturalWidth
  let sh = image.naturalHeight

  if (imgRatio > boxRatio) {
    sw = image.naturalHeight * boxRatio
    sx = (image.naturalWidth - sw) / 2
  } else {
    sh = image.naturalWidth / boxRatio
    sy = (image.naturalHeight - sh) / 2
  }

  ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dWidth, dHeight)
}

export function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const lines: string[] = []
  let current = words[0]

  for (let i = 1; i < words.length; i += 1) {
    const testLine = `${current} ${words[i]}`
    if (ctx.measureText(testLine).width <= maxWidth) {
      current = testLine
    } else {
      lines.push(current)
      current = words[i]
      if (lines.length === maxLines - 1) {
        const remaining = [current, ...words.slice(i + 1)].join(" ")
        lines.push(remaining)
        return lines
      }
    }
  }
  lines.push(current)
  return lines
}

export function drawDecorativeGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step = 48,
  alpha = 0.08
) {
  ctx.save()
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`
  ctx.lineWidth = 1
  for (let x = 0; x <= width; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }
  for (let y = 0; y <= height; y += step) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawGlowOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string
) {
  ctx.save()
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius)
  grad.addColorStop(0, color)
  grad.addColorStop(1, "rgba(0, 0, 0, 0)")
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function downloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  mimeType: "image/png" | "image/jpeg" | "image/webp" = "image/png",
  quality = 0.92
) {
  const dataUrl = canvas.toDataURL(mimeType, quality)
  const link = document.createElement("a")
  link.href = dataUrl
  link.download = filename
  link.click()
}
