export type Ink = CanvasRenderingContext2D
export type Paint = string | CanvasGradient
export type View = { left: number; top: number; w: number; h: number; cx: number; cy: number; size: number }

export function rand(n: number) {
  let v = Math.imul(n | 0, 0x45d9f3b)
  v = Math.imul(v ^ (v >>> 16), 0x45d9f3b)
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296
}

export function tint(a: number, b: number, u: number) {
  const channel = (k: number) => Math.round(((a >> k) & 255) * (1 - u) + ((b >> k) & 255) * u)
  return 'rgb(' + channel(16) + ',' + channel(8) + ',' + channel(0) + ')'
}

export function rect(g: Ink, c: Paint, x: number, y: number, w: number, h: number) {
  g.fillStyle = c
  g.fillRect(x, y, w, h)
}

export function shape(g: Ink, c: Paint, ...p: number[]) {
  g.beginPath()
  g.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.closePath()
  g.fillStyle = c
  g.fill()
}

export function line(g: Ink, c: Paint, w: number, ...p: number[]) {
  g.beginPath()
  g.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.lineWidth = w
  g.strokeStyle = c
  g.stroke()
}

export function oval(g: Ink, c: Paint, x: number, y: number, rx: number, ry = rx) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  g.fillStyle = c
  g.fill()
}

export function wash(g: Ink, y: number, d: number, ...colors: string[]) {
  const ramp = g.createLinearGradient(0, y, 0, y + d)
  colors.forEach((c, i) => ramp.addColorStop(i / (colors.length - 1), c))
  return ramp
}

export function bloom(g: Ink, x: number, y: number, r: number, color: string) {
  const fade = g.createRadialGradient(x, y, 0, x, y, r)
  fade.addColorStop(0, color)
  fade.addColorStop(1, color.slice(0, 7) + '00')
  rect(g, fade, x - r, y - r, r * 2, r * 2)
}

export function glint(g: Ink, x: number, y: number, length: number, power: number) {
  if (power <= 0) return
  g.save()
  g.globalAlpha *= power
  g.translate(x, y)
  g.scale(length, length)
  bloom(g, 0, 0, 1.05, '#ffb452b0')
  bloom(g, 0, 0, 0.46, '#ffedbaff')
  shape(g, '#fffada', -1, 0, -0.06, -0.034, 0, -0.56, 0.06, -0.034, 1, 0, 0.06, 0.034, 0, 0.56, -0.06, 0.034)
  g.restore()
}

// A dry, fixed tooth over the solid fills, in screen space so a held frame
// stays still. The only raster assets are this tile and the packed scrap.
let tooth: CanvasPattern | null = null
export function finish(g: Ink, v: View) {
  if (!tooth) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 256
    const pen = tile.getContext('2d')!
    const data = pen.createImageData(256, 256)
    for (let i = 0; i < data.data.length; i += 4) {
      const noise = rand(i + 7)
      data.data[i] = data.data[i + 1] = data.data[i + 2] = noise > 0.55 ? 255 : 0
      data.data[i + 3] = Math.abs(noise - 0.55) * 27
    }
    pen.putImageData(data, 0, 0)
    tooth = g.createPattern(tile, 'repeat')
  }
  g.save()
  g.translate(v.left, v.top)
  const step = v.size / 760
  g.scale(step, step)
  if (tooth) g.fillStyle = tooth
  g.fillRect(0, 0, v.w / step, v.h / step)
  g.restore()
}
