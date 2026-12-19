// Artwork in plate coordinates. Camera height, ball radii and every moving contact
// use the same units. Turn the entire plate over to see the teeth on the far side.
export type Pen = CanvasRenderingContext2D
export type Paint = string | CanvasGradient
export type Point = [number, number]
export interface Shot {
  x: number
  y: number
  h: number
  roll?: number
  zoom?: number
  red?: Point
  ivory?: Point
}

export const TAU = Math.PI * 2
export const INK = '#10171f'
export const DARK = '#080e17'
export const BRASS = '#d39952'
export const BONE = '#ffe6a6'
export const RED = '#fa4525'
export const IVORY = '#fff7d5'
export const u = (x: number, a = 0, b = 1) => Math.min(1, Math.max(0, (x - a) / (b - a)))
export const ease = (x: number, a = 0, b = 1) => {
  const t = u(x, a, b)
  return t * t * (3 - 2 * t)
}
export const mix = (a: number, b: number, f: number) => a + (b - a) * f
export const ring = (t: number, rate = 16, decay = 4) => (t <= 0 ? 0 : Math.sin(rate * t) * Math.exp(-decay * t))
export const turn = (x: number, y: number, a: number): Point => [
  x * Math.cos(a) - y * Math.sin(a),
  y * Math.cos(a) + x * Math.sin(a),
]
export const orbit = (x: number, y: number, r: number, a: number): Point => [x + r * Math.cos(a), y + r * Math.sin(a)]

export function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function tint(a: string, b: string, f: number) {
  if (f <= 0) return a
  if (f >= 1) return b
  const channel = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16)
  return 'rgb(' + [1, 3, 5].map((i) => Math.round(mix(channel(a, i), channel(b, i), f))).join(',') + ')'
}

export function ramp(c: Pen, x: number, y: number, xx: number, yy: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, xx, yy)
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
  return g
}

export function disc(c: Pen, x: number, y: number, r: number, fill: Paint, w = 0, stroke: Paint = INK) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = fill
  c.fill()
  if (w) line(c, stroke, w)
}

export function arc(c: Pen, x: number, y: number, r: number, color: Paint, w: number, a = 0, b = TAU) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  line(c, color, w)
}

export function line(c: Pen, color: Paint, w: number, ...points: number[]) {
  if (points.length) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  }
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}

export function shape(c: Pen, color: Paint, ...points: number[]) {
  if (points.length) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  }
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function pivot(c: Pen, x: number, y: number, r: number, a = 0) {
  disc(c, x, y, r, INK, r * 0.07, BRASS)
  disc(c, x, y, r * 0.67, ramp(c, x - r, y - r, x + r, y + r, BONE, BRASS, '#5d381e'))
  disc(c, x, y, r * 0.32, INK)
  arc(c, x, y, r * 0.86, BONE, r * 0.047, 3.55 + a, 5.2 + a)
  line(c, BRASS, r * 0.07, ...orbit(x, y, r * 0.26, a), ...orbit(x, y, -r * 0.26, a))
}

// Separate the spin of the inlaid eye from the fixed light and occluding rim.
export function enamel(c: Pen, [x, y]: Point, r: number, spin: number, white = false) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  disc(c, 0, 0, 1, white ? '#c28950' : '#861e1a', 0.068, DARK)
  disc(c, -0.045, -0.1, 0.893, white ? IVORY : RED)
  arc(c, 0, 0, 0.974, white ? IVORY : '#ffbd60', 0.063, 3.06, 5.87)
  arc(c, -0.025, -0.045, 0.819, white ? '#fff' : '#ff9762', 0.048, 3.74, 4.68)
  c.rotate(spin)
  disc(c, 0.46, 0, 0.135, white ? INK : BONE)
  c.restore()
}

// A 1600 × 900 backing plate, with overscan for the live stage. A pan moves
// the far plate much less than the apparatus, even on a long tracking shot.
export function far(c: Pen, s: Shot) {
  c.translate(s.x, s.y)
  c.scale(s.h / 900, s.h / 900)
}
