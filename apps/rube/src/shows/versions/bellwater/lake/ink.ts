import { TAU } from './motion'

export type Canvas = CanvasRenderingContext2D
type Paint = string | CanvasGradient
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u

export function mix(a: string, b: string, u: number): string {
  const from = parseInt(a.slice(1), 16)
  const to = parseInt(b.slice(1), 16)
  const channel = (bit: number) => Math.round(lerp((from >> bit) & 255, (to >> bit) & 255, u))
  return '#' + ((1 << 24) + (channel(16) << 16) + (channel(8) << 8) + channel(0)).toString(16).slice(1)
}

export function gradient(g: Canvas, x: number, y: number, u: number, v: number, ...inks: string[]): CanvasGradient {
  const ramp = g.createLinearGradient(x, y, u, v)
  inks.forEach((ink, i) => ramp.addColorStop(i / (inks.length - 1), ink))
  return ramp
}

export function halo(g: Canvas, x: number, y: number, r: number, ink: string) {
  const ramp = g.createRadialGradient(x, y, 0, x, y, r)
  ramp.addColorStop(0, ink)
  ramp.addColorStop(1, ink.slice(0, 7) + '00')
  g.fillStyle = ramp
  g.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function oval(g: Canvas, x: number, y: number, w: number, h: number, ink: Paint, tilt = 0) {
  g.beginPath()
  g.ellipse(x, y, w, h, tilt, 0, TAU)
  g.fillStyle = ink
  g.fill()
}

export function line(g: Canvas, path: string | Path2D, color: Paint, width = 1) {
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke(typeof path === 'string' ? new Path2D(path) : path)
}

export function fill(g: Canvas, path: string | Path2D, color: Paint) {
  g.fillStyle = color
  g.fill(typeof path === 'string' ? new Path2D(path) : path)
}
