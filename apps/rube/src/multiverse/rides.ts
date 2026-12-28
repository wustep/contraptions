import { makeRng } from '../../../../src/core/rng'
import { borrow, themeOf, type Loan } from './machine/borrow'
import { BALL, Path, cellsOf, contraption, disc, even, exitOf, frame, paint, poly, row, runPath, type Contraption, type G, type Live, type Pal, type Pt, type Realm } from './kit'
import type { HandOf } from './works'

/** Use the same pen on the plain runs, the little lengths either end of a machine, and the way through it. */
export type Pen = (g: G, p: Pal) => void
export const track = (pen: Pen): Realm['track'] => (g, p, run) => {
  g.lineCap = 'butt'
  runPath(g, run)
  pen(g, p)
}
export function rail(l: Live, pen: Pen, ...points: Pt[]): void {
  l.g.save()
  l.g.lineCap = 'butt'
  poly(l.g, points, false)
  pen(l.g, l.pal)
  l.g.restore()
}
export function stripe(g: G, ink: string, width: number, ...dash: number[]): void {
  if (dash.length) g.setLineDash(dash)
  paint(g, null, ink, width)
  if (dash.length) g.setLineDash([])
}
export const hand = (lw: number): HandOf => ({ ink, a, b, c, pale }) => ({ ink, a, b, c, pale, lw })

export function dot(g: G, x: number, y: number, r: number, fill: string, ink?: string, lw = 0.03): void {
  disc(g, x, y, r)
  paint(g, fill, ink, lw)
}
export function shape(g: G, fill: string, ...points: Pt[]): void {
  poly(g, points)
  paint(g, fill)
}
export function wash(g: G, y0: number, y1: number, ...stops: string[]): CanvasGradient {
  const grad = g.createLinearGradient(0, y0, 0, y1)
  stops.forEach((c, i) => grad.addColorStop(i / (stops.length - 1), c))
  return grad
}
export function around(g: G, x: number, y: number, n: number, angle: number, draw: (i: number) => void): void {
  for (let i = 0; i < n; i++) frame(g, x, y, angle + i * Math.PI * 2 / n, () => draw(i))
}

/** A rectangular stage, with the track's own cells already accounted for. */
export function stage(on: string, top: number, bottom: number): Pt[] {
  const own = cellsOf(on)
  const width = Math.ceil(exitOf(on)[0])
  const free: Pt[] = []
  for (let y = top; y <= bottom; y++) {
    for (const cell of row(width, y)) {
      if (!own.some(([a, b]) => a === cell[0] && b === y)) free.push(cell)
    }
  }
  return free
}

interface Scene {
  name: string
  on: string
  top: number
  bottom: number
}

/** A winding road. Draw the very same samples the ball rides, even where it doubles back on itself. */
export function course(pen: Pen, scene: Scene & {
  via?: Pt[]
  firm?: boolean
  behind?(l: Live): void
  beside?(l: Live): void
}): Contraption {
  const { name, on, top, bottom, via, behind, beside } = scene
  const [ex, ey] = exitOf(on)
  // Leave a straight stub at each joint. A diagonal cut here opens a wedge on the neighbouring run.
  const path = new Path()
  if (via) {
    const way = even([[-0.33, 0], ...via, [ex - 0.17, ey]])
    path.to(-0.33, 0, 2.1).coast(way, 2.1, 1.45, 80, 3.5)
  }
  path.to(ex, ey, 2.1)
  const road = [path.segs[0].from, ...path.segs.map((seg) => seg.to)]
  return contraption({
    name, on: [on], big: true, firm: scene.firm, clear: () => stage(on, top, bottom),
    make: () => ({ path, s: null }),
    draw(l) {
      behind?.(l)
      rail(l, pen, ...road)
      beside?.(l)
    },
  })
}

// These paths already ease to a stop. Run the empty trip backwards in lane time so it eases only once.
export function trip(l: Live, start: number, duration: number): number {
  const s = l.since(start)
  return s < duration ? s / duration : (l.T - s) / (l.T - duration)
}

/** A passenger gets on at one stop and off at another. The empty car has the rest of the beat to get back.
 * Position is the ball's centre. Even the return trip follows the actual lane, in reverse. */
interface Seat { x: number; y: number; f: number; back: boolean }
export function ferry(pen: Pen, scene: Scene & {
  from?: number
  to?: number
  via?: Pt[]
  duration?: number
  draw(l: Live, seat: Seat): void
}): Contraption {
  const { name, on, top, bottom, via = [], from = 0, duration = 1.24 } = scene
  const [end, y] = exitOf(on)
  const to = scene.to ?? end - 0.5
  const way = even([[from, 0], ...via, [to, y]])
  const path = new Path().to(from, 0, 2)
  const start = path.t
  path.along((f) => way((1 - Math.cos(Math.PI * f)) / 2), duration, 44).to(end, y, 2)
  const seat = (l: Live): Seat => {
    const f = trip(l, start, duration)
    const { x, y } = l.at(start + f * duration)
    return { x, y, f, back: l.since(start) > duration }
  }
  return contraption({
    name, on: [on], big: true, firm: true, clear: () => stage(on, top, bottom),
    make: () => ({ path, s: null }),
    draw(l) {
      rail(l, pen, [-0.5, 0], [from, 0])
      rail(l, pen, [to, y], [end, y])
      scene.draw(l, seat(l))
    },
  })
}

/** A row of things that answer as the ball passes. `at(x)` gives lane time at x. */
export function rowOf(pen: Pen, name: string, draw: (l: Live, at: (x: number) => number) => void, tall = false): Contraption {
  return contraption({
    name, on: tall ? ['RRR', 'RRRR'] : ['RR', 'RRR', 'RRRR'],
    clear: (on) => tall ? row(on.length - 1, -1) : [],
    make(_rng, on) {
      const path = new Path().to(...exitOf(on))
      return { path, s: (x: number) => path.t * (x + 0.5) / (on.length - 1) }
    },
    draw(l, at) {
      rail(l, pen, [-0.5, 0], [l.n - 0.5, 0])
      draw(l, at)
    },
  })
}

type Carrier = (l: Live, x: number, y: number, f: number) => void
/** The narrow lift or drop, a cell wide. Its ends are open, so a car leaving the shaft folds away. */
export function shaft(pen: Pen, name: string, dir: 1 | -1, carry: (l: Live, f: number) => void, height = 0.5): Contraption {
  const d = dir > 0 ? 'D' : 'U'
  return contraption({
    name, on: [d.repeat(2), d.repeat(3), d.repeat(4)],
    make(_rng, on) {
      const end = exitOf(on)[1]
      const path = new Path(0, -dir * 0.5).to(0, end, dir > 0 ? 2.4 : 1.5)
      return { path, s: end }
    },
    draw(l, end) {
      rail(l, pen, [0, -dir * 0.5], [0, end])
      l.each(({ x, y }) => {
        const f = (dir * y + 0.5) / l.n
        const size = Math.min(1, (0.5 + y * dir) / height, Math.abs(end - y) / height)
        frame(l.g, x, y, 0, () => carry(l, f), size)
      })
    },
  })
}

/** A step with a landing at each end, sometimes extended by a cell. */
export function step(pen: Pen, name: string, dir: 1 | -1, carry: Carrier): Contraption {
  const d = dir > 0 ? 'D' : 'U'
  return contraption({
    name, on: ['R' + d + 'R', 'RR' + d + 'R', 'R' + d + 'RR', 'RR' + d + 'RR'],
    make(_rng, on) {
      const x = on.indexOf(d) - 1
      const path = new Path().to(x, 0)
      const start = path.t
      path.in(x, dir, 0.68, 'inout').to(...exitOf(on))
      return { path, s: { x, start, end: exitOf(on)[0] } }
    },
    draw(l, { x, start, end }) {
      rail(l, pen, [-0.5, 0], [x, 0])
      rail(l, pen, [x, dir], [end, dir])
      const f = trip(l, start, 0.68)
      carry(l, x, l.at(start + f * 0.68).y, f)
    },
  })
}

/** A whole number of turns per beat so there is no hitch where it repeats. */
export function rollers(name: string, turn: (l: Live, i: number) => void): Contraption {
  return contraption({
    name, on: ['RR', 'RRR', 'RRRR'],
    make(_rng, on) {
      const path = new Path().to(...exitOf(on))
      return { path, s: path.t }
    },
    draw(l, dur) {
      const n = l.n * 4
      const phase = l.tau / l.T * Math.PI * 2 * Math.round(l.T * l.n / dur / (0.125 * Math.PI * 2))
      for (let i = 0; i < n; i++) frame(l.g, (i + 0.5) / 4 - 0.5, BALL + 0.12, phase, () => turn(l, i))
    },
  })
}

/** A sinuous shaft. The feet and crown are always straight on the neighbouring track. */
export function slalom(pen: Pen, name: string, dir: 1 | -1, draw: (l: Live, x: number, y: number, i: number) => void): Contraption {
  const d = dir > 0 ? 'D' : 'U'
  return contraption({
    name, on: [d.repeat(3), d.repeat(4), d.repeat(5)],
    make(_rng, on) {
      const n = on.length - 1
      const samples = n * 16
      const way = (f: number): Pt => {
        const wave = f <= 1 / samples || f >= (samples - 1) / samples ? 0 : Math.sin(Math.PI * n * f)
        return [0.15 * wave * Math.abs(wave), dir * (n * f - 0.5)]
      }
      const path = new Path(0, -dir * 0.5).along(way, n * 0.63, samples)
      return { path, s: [path.segs[0].from, ...path.segs.map((s) => s.to)] }
    },
    draw(l, road) {
      rail(l, pen, ...road)
      for (let i = 0; i < l.n; i++) draw(l, i % 2 ? 0.29 : -0.29, dir * i, i)
    },
  })
}

/** A short winding incline with a device working alongside the road. */
export function bank(pen: Pen, name: string, dir: 1 | -1, draw: (l: Live, x: number, y: number, middle: number) => void): Contraption {
  const d = dir > 0 ? 'D' : 'U'
  return contraption({
    name, on: ['R' + d + 'R', 'RR' + d + 'R', 'R' + d + 'RR', 'RR' + d + 'RR'],
    make(_rng, on) {
      const x = on.indexOf(d) - 1
      // Two quarter turns with room for the inside edge of even the widest pen.
      const r = 0.38
      const path = new Path().to(x - r, 0)
        .round(x - r, dir * r, r, -dir * Math.PI / 2, 0, 0.31)
        .in(x, dir * (1 - r), 0.12)
        .round(x + r, dir * (1 - r), r, dir * Math.PI, dir * Math.PI / 2, 0.31)
      const middle = (path.t + path.segs[0].dur) / 2
      path.to(...exitOf(on))
      return { path, s: { x, middle, road: [path.segs[0].from, ...path.segs.map((s) => s.to)] } }
    },
    draw(l, { x, middle, road }) {
      rail(l, pen, ...road)
      draw(l, x, dir * 0.5, middle)
    },
  })
}

/** Use Machine's placement and drawing for pieces that fit a two-second beat. */
export function loan(p: Pal, piece: Parameters<typeof borrow>[0], spec: Loan): Contraption {
  return borrow(piece, spec, makeRng(piece.name), themeOf({ d: p.b, e: p.pale, ...p }))
}
