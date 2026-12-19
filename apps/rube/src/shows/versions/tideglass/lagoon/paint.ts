import { clamp, seg } from '../../../../../../../src/core/ease'

export type Brush = CanvasRenderingContext2D
export type Paint = string | CanvasGradient
export const TAU = Math.PI * 2
export const ink = '#082738'
export const gold = '#efb966'
export const shell = '#fff4cf'
export const red = '#fa421e'
export const smooth = (x: number, a: number, b: number) => {
  const u = seg(x, a, b)
  return u * u * (3 - 2 * u)
}
export const alpha = (hex: string, a: number) => hex + Math.round(255 * clamp(a)).toString(16).padStart(2, '0')

export function gradient(g: Brush, x: number, y: number, X: number, Y: number, ...colors: string[]) {
  const grad = g.createLinearGradient(x, y, X, Y)
  colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c))
  return grad
}
export function fill(g: Brush, color: Paint) {
  g.fillStyle = color
  g.fill()
}
export function stroke(g: Brush, color: Paint, width: number) {
  g.lineWidth = width
  g.strokeStyle = color
  g.stroke()
}
export function line(g: Brush, x: number, y: number, X: number, Y: number, color: Paint, width: number) {
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(X, Y)
  stroke(g, color, width)
}
export function oval(g: Brush, x: number, y: number, w: number, h: number, color: Paint) {
  g.beginPath()
  g.ellipse(x, y, w, h, 0, 0, TAU)
  fill(g, color)
}
export function arc(g: Brush, x: number, y: number, r: number, a: number, b: number, color: Paint, width: number) {
  g.beginPath()
  g.arc(x, y, r, a, b)
  stroke(g, color, width)
}
