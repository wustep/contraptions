import type p5 from 'p5'
import type { Pt } from '../../../../parts'

/**
 * The hand the theatre is drawn in: ink line and flat wash, straight onto the canvas, in cells. The house and its
 * machines are a section, the way an engineer's plate shows one: a wash of colour for what a thing is made of, a line
 * of ink round it, and hatching where it turns from the light. No gradients and no glow: the stage's light is which
 * papers are on it.
 */
export interface Pen {
  g: CanvasRenderingContext2D
  /** Pixels a cell. */
  k: number
  /** One pixel, in cells. */
  px: number
}

/** Draw with `fn` in cells, the canvas left as it was found. */
export function paint(p: p5, k: number, fn: (b: Pen) => void): void {
  const g = p.drawingContext as CanvasRenderingContext2D
  g.save()
  g.scale(k, k)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  fn({ g, k, px: 1 / k })
  g.restore()
}

/** Where the frame is, in cells: the canvas's corners read back through its transform. */
export function frame(b: Pen): { x0: number; y0: number; x1: number; y1: number } {
  const m = b.g.getTransform().inverse()
  const { width: w, height: h } = b.g.canvas
  const xs = [m.e, m.a * w + m.e, m.c * h + m.e, m.a * w + m.c * h + m.e]
  const ys = [m.f, m.b * w + m.f, m.d * h + m.f, m.b * w + m.d * h + m.f]
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

/** Whether a box is anywhere in the frame: most of the house is out of most shots. */
export function seen(b: Pen, x0: number, y0: number, x1: number, y1: number): boolean {
  const f = frame(b)
  return x1 >= f.x0 && x0 <= f.x1 && y1 >= f.y0 && y0 <= f.y1
}

/* ------------------------------------------------------------------ numbers */

export const TAU = Math.PI * 2
export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v)
export const lerp = (a: number, b: number, f: number): number => a + (b - a) * f
/** 0 before `a`, 1 after `b`, a smooth step between. */
export function smooth(t: number, a: number, b: number): number {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
/** Smoother: no jolt at either end, for a camera or anything heavy. */
export function glide(t: number, a: number, b: number): number {
  const u = clamp((t - a) / (b - a))
  return u * u * u * (u * (u * 6 - 15) + 10)
}
/** A blow at `t0`: still before it, `amp` over at once, swinging back to rest. */
export function ring(t: number, t0: number, amp: number, hz: number, decay: number): number {
  const u = t - t0
  return u < 0 || u > 8 / decay ? 0 : amp * Math.exp(-decay * u) * Math.sin(u * hz * TAU)
}
/** Let go at `t0`, from 0 to 1, past it and back, settling: how a hung thing arrives. */
export function settle(t: number, t0: number, hz: number, decay: number): number {
  const u = t - t0
  return u <= 0 ? 0 : 1 - Math.exp(-decay * u) * Math.cos(u * hz * TAU)
}
/** A stable hash, 0 to 1. */
export function hash(a: number, b = 0, s = 0): number {
  let h = (a * 374761393 + b * 668265263 + s * 1013904223) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/**
 * A smooth curve through `[t, v]` keys that never overshoots them (a monotone cubic): how a thing that is hauled, let
 * down or drifting moves between the places the music puts it. It starts and stops at rest, unless it is `running`.
 */
export function track(keys: readonly (readonly [number, number])[], running = false): (t: number) => number {
  const n = keys.length
  const d: number[] = []
  for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]))
  const m: number[] = [running ? d[0] : 0]
  for (let i = 1; i < n - 1; i++) {
    const a = d[i - 1]
    const b = d[i]
    if (a * b <= 0) m.push(0)
    else {
      const wa = 2 * (keys[i + 1][0] - keys[i][0]) + (keys[i][0] - keys[i - 1][0])
      const wb = keys[i + 1][0] - keys[i][0] + 2 * (keys[i][0] - keys[i - 1][0])
      m.push((wa + wb) / (wa / a + wb / b))
    }
  }
  m.push(running ? d[n - 2] : 0)
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1]
    if (t >= keys[n - 1][0]) return keys[n - 1][1]
    let lo = 0
    let hi = n - 2
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (keys[mid][0] <= t) lo = mid
      else hi = mid - 1
    }
    const h = keys[lo + 1][0] - keys[lo][0]
    const u = (t - keys[lo][0]) / h
    const u2 = u * u
    const u3 = u2 * u
    return keys[lo][1] * (2 * u3 - 3 * u2 + 1) + m[lo] * h * (u3 - 2 * u2 + u) + keys[lo + 1][1] * (3 * u2 - 2 * u3) + m[lo + 1] * h * (u3 - u2)
  }
}

/* ------------------------------------------------------------------ colour */

const cache = new Map<string, [number, number, number]>()
export function rgb(hex: string): [number, number, number] {
  let v = cache.get(hex)
  if (!v) {
    v = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
    cache.set(hex, v)
  }
  return v
}
const hx = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
/** `a` mixed `f` of the way to `b`. */
export function mix(a: string, b: string, f: number): string {
  if (f <= 0) return a
  if (f >= 1) return b
  const p = rgb(a)
  const q = rgb(b)
  return `#${hx(p[0] + (q[0] - p[0]) * f)}${hx(p[1] + (q[1] - p[1]) * f)}${hx(p[2] + (q[2] - p[2]) * f)}`
}
export function rgba(c: string, a: number): string {
  const [r, g, b] = rgb(c)
  return `rgba(${r},${g},${b},${clamp(a).toFixed(3)})`
}

/* ------------------------------------------------------------------ marks */

/** The house's line: a share of a cell, so it is a pen's line at every distance, and never under most of a pixel. */
export const LINE = 0.05
const width = (b: Pen, w: number) => Math.max(w, b.px * 0.8)

export function trace(b: Pen, pts: readonly Pt[], close = true): void {
  const { g } = b
  g.beginPath()
  g.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1])
  if (close) g.closePath()
}
/** Fills and inks whatever path is open. Leave either out for the other alone. */
export function wash(b: Pen, fill: string | null, ink: string | null, w = LINE): void {
  if (fill) {
    b.g.fillStyle = fill
    b.g.fill()
  }
  if (ink) {
    b.g.strokeStyle = ink
    b.g.lineWidth = width(b, w)
    b.g.stroke()
  }
}
export function poly(b: Pen, pts: readonly Pt[], fill: string | null, ink: string | null = null, w = LINE): void {
  trace(b, pts)
  wash(b, fill, ink, w)
}
export function box(b: Pen, x0: number, y0: number, x1: number, y1: number, fill: string | null, ink: string | null = null, w = LINE): void {
  b.g.beginPath()
  b.g.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0))
  wash(b, fill, ink, w)
}
export function disc(b: Pen, x: number, y: number, r: number, fill: string | null, ink: string | null = null, w = LINE): void {
  if (r <= 0) return
  b.g.beginPath()
  b.g.arc(x, y, r, 0, TAU)
  wash(b, fill, ink, w)
}
export function line(b: Pen, x0: number, y0: number, x1: number, y1: number, ink: string, w = LINE): void {
  b.g.beginPath()
  b.g.moveTo(x0, y0)
  b.g.lineTo(x1, y1)
  wash(b, null, ink, w)
}
export function curve(b: Pen, pts: readonly Pt[], ink: string, w = LINE): void {
  trace(b, pts, false)
  wash(b, null, ink, w)
}
/** A timber, a rod or a bar: a wash `w` across with a line of ink down each side and over its ends. */
export function rod(b: Pen, x0: number, y0: number, x1: number, y1: number, w: number, fill: string, ink: string, pen = LINE): void {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1
  const nx = (-(y1 - y0) / L) * (w / 2)
  const ny = ((x1 - x0) / L) * (w / 2)
  poly(b, [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], fill, ink, pen)
}
/** A rope: a pale line inside a dark one. */
export function rope(b: Pen, pts: readonly Pt[], fill: string, ink: string, w = 0.1): void {
  trace(b, pts, false)
  wash(b, null, ink, w + 0.05)
  wash(b, null, fill, w * 0.62)
}
/** A short pin's head, or an axle's. */
export function pin(b: Pen, x: number, y: number, r: number, fill: string, ink: string): void {
  disc(b, x, y, r, fill, ink, LINE * 0.8)
  disc(b, x, y, r * 0.28, ink)
}

/**
 * Ruled lines across a box at 45 degrees, clipped to it: a cut wall, or a side in shade. `dir` leans them the other
 * way. They are ruled on the drawing and not from the box's corner, so a wall cut to what the frame shows of it keeps
 * its lines where they are as the frame moves over it.
 */
export function hatch(b: Pen, x0: number, y0: number, x1: number, y1: number, gap: number, ink: string, w = 0.025, dir = 1): void {
  // Ruling closer than a couple of pixels is a grey smear: from far off the wash alone says it.
  if (gap * b.k < 3) return
  const { g } = b
  g.beginPath()
  const [from, to] = dir > 0 ? [x0 - y1, x1 - y0] : [x0 + y0, x1 + y1]
  for (let c = Math.ceil(from / gap) * gap; c < to; c += gap) {
    // Each line is x - y = c (or x + y = c), cut to the box.
    const ya = Math.max(y0, dir > 0 ? x0 - c : c - x1)
    const yb = Math.min(y1, dir > 0 ? x1 - c : c - x0)
    if (yb <= ya) continue
    g.moveTo(dir > 0 ? c + ya : c - ya, ya)
    g.lineTo(dir > 0 ? c + yb : c - yb, yb)
  }
  wash(b, null, ink, w)
}
/** Lines round a disc's shaded side: arcs inside its rim, low and to the right, thinning. */
export function shade(b: Pen, x: number, y: number, r: number, ink: string, n = 3, gap = 0.12, w = 0.022): void {
  if (gap * b.k < 2.4) return
  const { g } = b
  g.beginPath()
  for (let i = 1; i <= n; i++) {
    const rr = r - gap * i
    if (rr <= 0) break
    const a = 0.62 - i * 0.1
    g.moveTo(x + Math.cos(-a + 0.8) * rr, y + Math.sin(-a + 0.8) * rr)
    g.arc(x, y, rr, -a + 0.8, a + 0.8)
  }
  wash(b, null, ink, w)
}
/** A dashed centre line, as a drawing gives a wheel or a shaft. */
export function centre(b: Pen, x0: number, y0: number, x1: number, y1: number, ink: string): void {
  const { g } = b
  g.save()
  g.setLineDash([0.9, 0.22, 0.16, 0.22])
  g.lineCap = 'butt'
  line(b, x0, y0, x1, y1, ink, 0.022)
  g.restore()
}

/** A toothed wheel's outline: `n` teeth of depth `d` outside radius `r`, turned by `a`. */
export function gear(x: number, y: number, r: number, n: number, d: number, a: number): Pt[] {
  const out: Pt[] = []
  const s = TAU / n
  for (let i = 0; i < n; i++) {
    const c = a + i * s
    for (const [f, rr] of [[-0.27, r], [-0.15, r + d], [0.15, r + d], [0.27, r]] as const) out.push([x + Math.cos(c + f * s) * rr, y + Math.sin(c + f * s) * rr])
  }
  return out
}
/** `fn` drawn in axes moved to `[x, y]` and turned by `a`. */
export function at(b: Pen, x: number, y: number, a: number, fn: () => void): void {
  b.g.save()
  b.g.translate(x, y)
  if (a) b.g.rotate(a)
  fn()
  b.g.restore()
}
