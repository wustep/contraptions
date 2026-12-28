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

/** The turns of track that a small machine is made for: along, up or down a step, and straight up or down. */
export const ALONG = ['RRR', 'RRRR']
export const UP = ['RUR', 'RURR', 'RRUR', 'RRURR']
export const DOWN = ['RDR', 'RDRR', 'RRDR', 'RRDRR']
export const LIFT = ['UUU', 'UUUU']
export const FALL = ['DDD', 'DDDD']
/** Which cell along the step is in. */
export const stepAt = (on: string): number => on.search(/[UD]/) - 1
/** `corners`, for a step down: what is left of the block is under the way in, and over the way out. */
export const nooks = (on: string): Pt[] => [...(on.startsWith('RR') ? [[0, 1] as Pt] : []), ...(on.endsWith('RR') ? [[stepAt(on) + 1, 0] as Pt] : [])]
/** What a ball rolls on, all along its way: the same line, a ball's radius (or `off`) to the under side of it. */
export function bed(way: Pt[], off = BALL): Pt[] {
  return way.map(([x, y], i) => {
    const [ax, ay] = way[Math.max(0, i - 1)]
    const [bx, by] = way[Math.min(way.length - 1, i + 1)]
    const d = Math.hypot(bx - ax, by - ay) || 1
    const side = bx >= ax ? 1 : -1
    return [x - ((by - ay) / d) * off * side, y + ((bx - ax) / d) * off * side]
  })
}
/** The places a path goes through, from its start. */
export const wayOf = (path: Path): Pt[] => [path.segs[0].from, ...path.segs.map((s) => s.to)]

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
