import type { Pt } from '../../../../parts'
import type { Framing } from '../../../registry'
import { UNIT } from './geo'
import { clamp, glide, lerp } from './pen'

/**
 * The camera's grammar, in the house's own units: a shot is a stretch of show time with one way of framing, and a cut
 * is where one gives way to the next. `tall` is how many units the frame shows, top to bottom.
 */
export interface View {
  x: number
  y: number
  tall: number
}
export type Frame = (t: number) => View
export interface Shot {
  /** Show time it starts. */
  from: number
  frame: Frame
  /** What it is about, for Zoom: the ball, if it does not say; or the middle of its own frame, with the ball elsewhere in the house. */
  focus?: ((t: number) => Pt) | 'middle'
  /** How much of Zoom's closeness it can take, 0 to 1. */
  close?: (t: number) => number
}

export const hold = (x: number, y: number, tall: number): Frame => () => ({ x, y, tall })

/** From view to view, a smooth line through all of them: slow away and slow home, never stopping on the way. */
export function move(...keys: [number, number, number, number][]): Frame {
  const n = keys.length
  const T = keys.map((k) => k[0])
  const val = (d: 1 | 2 | 3) => {
    const v = keys.map((k) => (d === 3 ? Math.log(k[3]) : k[d]))
    // Tangents through the middle keys (finite differences), none at the ends.
    const m = v.map((_, i) => (i === 0 || i === n - 1 ? 0 : ((v[i + 1] - v[i]) / (T[i + 1] - T[i]) + (v[i] - v[i - 1]) / (T[i] - T[i - 1])) / 2))
    // Never past a key it should stop short of.
    for (let i = 1; i < n - 1; i++) if ((v[i + 1] - v[i]) * (v[i] - v[i - 1]) <= 0) m[i] = 0
    return (t: number) => {
      if (t <= T[0]) return v[0]
      if (t >= T[n - 1]) return v[n - 1]
      let i = 0
      while (t >= T[i + 1]) i++
      const h = T[i + 1] - T[i]
      const u = (t - T[i]) / h
      const u2 = u * u
      const u3 = u2 * u
      return v[i] * (2 * u3 - 3 * u2 + 1) + m[i] * h * (u3 - 2 * u2 + u) + v[i + 1] * (3 * u2 - 2 * u3) + m[i + 1] * h * (u3 - u2)
    }
  }
  const x = val(1)
  const y = val(2)
  const z = val(3)
  return (t) => ({ x: x(t), y: y(t), tall: Math.exp(z(t)) })
}

/** The ball's place averaged over `win` seconds either side, a little behind. */
export function smoothed(where: (t: number) => Pt, t: number, win: number, lag = 0): Pt {
  let x = 0
  let y = 0
  let w = 0
  const n = 9
  for (let i = -n; i <= n; i++) {
    const k = 1 - Math.abs(i) / (n + 1)
    const [px, py] = where(t - lag + (i / n) * win)
    x += px * k
    y += py * k
    w += k
  }
  return [x / w, y / w]
}
/** With the ball, eased: `share` of its moves across and down, about `[cx, cy]`, set off by `[dx, dy]`. */
export function follow(where: (t: number) => Pt, tall: number, o: { dx?: number; dy?: number; win?: number; lag?: number; x?: [number, number]; y?: [number, number] } = {}): Frame {
  return (t) => {
    const [x, y] = smoothed(where, t, o.win ?? 0.7, o.lag ?? 0)
    const fx = x + (o.dx ?? 0)
    const fy = y + (o.dy ?? 0)
    return { x: o.x ? soft(fx, o.x) : fx, y: o.y ? soft(fy, o.y) : fy, tall }
  }
}
/** Held inside a range without a corner where it meets the end. */
function soft(v: number, [a, b]: [number, number]): number {
  const e = Math.min(2.5, (b - a) / 2)
  if (e <= 0) return a
  if (v < a + e) {
    const u = clamp((v - (a - e)) / (2 * e))
    return a + e * u * u
  }
  if (v > b - e) {
    const u = clamp((b + e - v) / (2 * e))
    return b - e * u * u
  }
  return v
}
/** One frame eased into another over `[t0, t1]`. */
export function blend(a: Frame, b: Frame, t0: number, t1: number): Frame {
  return (t) => {
    if (t <= t0) return a(t)
    if (t >= t1) return b(t)
    const u = glide(t, t0, t1)
    const p = a(t)
    const q = b(t)
    return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), tall: Math.exp(lerp(Math.log(p.tall), Math.log(q.tall), u)) }
  }
}

export class Camera {
  constructor(
    readonly shots: Shot[],
    private readonly ball: (t: number) => Pt,
  ) {}
  at(t: number): Framing {
    let i = 0
    while (i + 1 < this.shots.length && t >= this.shots[i + 1].from) i++
    const s = this.shots[i]
    const v = s.frame(t)
    const f = s.focus === 'middle' ? [v.x, v.y] : (s.focus ?? this.ball)(t)
    return { x: v.x * UNIT, y: v.y * UNIT, cells: v.tall * UNIT, focus: [f[0] * UNIT, f[1] * UNIT], zoomFull: s.close?.(t) ?? 1 }
  }
  cuts(): number[] {
    return this.shots.slice(1).map((s) => s.from)
  }
}
