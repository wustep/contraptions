import type { Pt } from '../../../../parts'
import { BR } from './geo'

/**
 * The ball's one path: stretches laid end to end in show time, each pinned to the music at both ends, so a landing or a
 * knock is on its note by construction. Every stretch says how the ball turns in it: `roll` with the ground it covers,
 * `free` with whatever spin it left with, `held` not at all, or at a rate of its own (in the drum, where the ground
 * does the moving).
 */
export type Turning = 'roll' | 'free' | 'held' | ((t: number) => number)
export interface Stretch {
  kind: 'rest' | 'fly' | 'roll' | 'ride'
  t0: number
  t1: number
  fn: (t: number) => Pt
  turning: Turning
}

/** Units a second squared: a unit is about a foot, and the theatre's time is a little slow. */
export const G = 30

export class BallPath {
  /** Turn at every sixtieth of a second, radians. */
  private readonly turnedAt: number[] = []
  constructor(readonly moves: Stretch[]) {
    let turned = 0
    let rate = 0
    let last = this.at(0)
    const end = moves[moves.length - 1].t1
    for (let i = 0; i <= Math.ceil(end * 60) + 1; i++) {
      const t = i / 60
      const m = moves[this.index(t)]
      const p = this.at(t)
      const d = m.turning === 'roll' ? (p[0] - last[0]) / BR : m.turning === 'free' ? rate / 60 : m.turning === 'held' ? 0 : m.turning(t) / 60
      // What it leaves the ground with it keeps in the air.
      rate = d * 60
      turned += d
      this.turnedAt.push(turned)
      last = p
    }
  }

  index(t: number): number {
    const ms = this.moves
    let lo = 0
    let hi = ms.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (ms[mid].t0 <= t) lo = mid
      else hi = mid - 1
    }
    return lo
  }
  at(t: number): Pt {
    const m = this.moves[this.index(t)]
    return m.fn(Math.max(m.t0, Math.min(m.t1, t)))
  }
  turned(t: number): number {
    const f = Math.max(0, t) * 60
    const i = Math.min(this.turnedAt.length - 2, Math.floor(f))
    return this.turnedAt[i] + (this.turnedAt[i + 1] - this.turnedAt[i]) * Math.min(1, f - i)
  }
}

/** Builds a path stretch by stretch, each from where the last left the ball. */
export class Route {
  readonly moves: Stretch[] = []
  constructor(
    public here: Pt,
    public now: number,
  ) {}

  private add(kind: Stretch['kind'], t1: number, fn: (t: number) => Pt, turning: Turning): this {
    if (t1 <= this.now) throw new Error(`the route goes back in time at ${t1}`)
    this.moves.push({ kind, t0: this.now, t1, fn, turning })
    this.here = fn(t1)
    this.now = t1
    return this
  }
  rest(until: number): this {
    const p = this.here
    return this.add('rest', until, () => p, 'held')
  }
  /** Through the air, to land on `to` at `until`. */
  fly(until: number, to: Pt, g = G): this {
    const [x, y] = this.here
    const t0 = this.now
    const T = until - t0
    const vx = (to[0] - x) / T
    const vy = (to[1] - y) / T - (g * T) / 2
    return this.add('fly', until, (t) => [x + vx * (t - t0), y + vy * (t - t0) + (g / 2) * (t - t0) ** 2], 'free')
  }
  /** Along a line of points, setting off at `v0` units a second and arriving at `v1` (left out, the stretch's mean). */
  roll(until: number, to: Pt[], v0?: number, v1?: number): this {
    const pts = [this.here, ...to]
    const t0 = this.now
    const T = until - t0
    const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
    const total = lens.reduce((a, b) => a + b, 0)
    const m0 = ((v0 ?? total / T) * T) / total
    const m1 = ((v1 ?? total / T) * T) / total
    return this.add('roll', until, (t) => {
      const u = (t - t0) / T
      const u2 = u * u
      const u3 = u2 * u
      let s = ((u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) + (u3 - u2) * m1) * total
      let i = 0
      while (i < lens.length - 1 && s > lens[i]) s -= lens[i++]
      const f = s / lens[i]
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]
    }, 'roll')
  }
  /** Wherever `fn` says: carried, or rolling on something that moves. */
  ride(until: number, fn: (t: number) => Pt, turning: Turning = 'held'): this {
    return this.add('ride', until, fn, turning)
  }
  build(end: number): BallPath {
    if (end > this.now) this.rest(end)
    return new BallPath(this.moves)
  }
}
