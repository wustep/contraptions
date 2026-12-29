import { BALL, Path, cellsOf, contraption, disc, ends, even, exitOf, frame, line, paint, poly, row, runPath, type Contraption, type G, type Live, type Pal, type Pt, type Realm } from './kit'
import type { HandOf } from './works'

/** Use the same pen on the plain runs, the little lengths either end of a machine, and the way through it. */
export type Pen = (g: G, p: Pal) => void

/**
 * What a pen is going along just now: the whole of it, for the lines that run its length; the lengths it is in, a cell
 * at a time, for the marks across it, which are spaced to go into each of them a whole number of times, so that where
 * two lengths meet there is never half a mark, nor two together; and wherever it stops short of the next thing.
 */
interface Way { whole(g: G): void; parts: { on(g: G, by: number): void; len: number; unit: number; mouths: number }[]; lap: number; stops: [x: number, y: number, a: number, past: boolean][] }
let way: Way | null = null
function lay(g: G, p: Pal, pen: Pen, on: Way): void {
  g.save()
  g.lineCap = 'butt'
  way = on
  on.whole(g)
  pen(g, p)
  way = null
  g.restore()
}
export const track = (pen: Pen): Realm['track'] => (g, p, run) => {
  const stops: Way['stops'] = []
  ends(run, (x, y, a) => stops.push([x, y, a, true]))
  lay(g, p, pen, {
    whole: (h) => runPath(h, run),
    parts: run.cells.map((c) => {
      const len = c.half ? 0.5 : c.in === c.out ? 1 : Math.PI / 4
      return { on: (h) => runPath(h, { ...run, cells: [c] }), len, unit: len, mouths: 0 }
    }),
    stops,
    lap: 0,
  })
}
/** How far a machine's rail is run on into the next cell, over the end of the track there: the two are one piece. */
const LAP = 0.02
/** Each line of it goes that much further than the one under it, so that no edge of the under one shows at the seam. */
const STEP = 0.012
export function rail(l: Live, pen: Pen, ...points: Pt[]): void {
  const z = points.length - 1
  const stops: Way['stops'] = []
  const laps: [number, number, number][] = []
  /** Which end the marks are counted from: one that meets the track, or else another machine, or else the first. */
  let from = -1
  for (const [i, j, age] of [[0, 1, 0], [z, z - 1, 1e9]] as const) {
    const a = Math.atan2(points[i][1] - points[j][1], points[i][0] - points[j][0])
    const mouth = l.at(age)
    const met = Math.hypot(mouth.x - points[i][0], mouth.y - points[i][1]) < 1e-6
    // Another machine hard up against this one has no track there to be run on over.
    const bare = i ? l.last : l.first
    if (met && !bare) laps.push([i, Math.cos(a), Math.sin(a)])
    if (met && from < 0) from = i
    if (met && i) l.led = true
    if (!met || bare) stops.push([...points[i], a, met && i > 0])
  }
  const lapped = (by: number) => {
    const on = [...points]
    for (const [i, x, y] of laps) on[i] = [points[i][0] + x * by, points[i][1] + y * by]
    return on
  }
  const len = points.reduce((sum, [x, y], n) => (n ? sum + Math.hypot(x - points[n - 1][0], y - points[n - 1][1]) : 0), 0)
  const on: Way = {
    whole(g) {
      poly(g, lapped(on.lap), false)
      on.lap += STEP
    },
    // The marks are counted off from there, as they are on the track, and put back on what is lapped.
    parts: [{ on: (g, by) => void poly(g, (laps[0]?.[0] ?? from) > 0 ? lapped(by).reverse() : lapped(by), false), len, unit: laps.length > 1 ? len / Math.max(1, Math.round(len)) : 1, mouths: laps.length }],
    stops,
    lap: LAP,
  }
  lay(l.g, l.pal, pen, on)
}
export function stripe(g: G, ink: string, width: number, ...dash: number[]): void {
  if (!way) {
    if (dash.length) g.setLineDash(dash)
    paint(g, null, ink, width)
    if (dash.length) g.setLineDash([])
    return
  }
  if (!dash.length) {
    way.whole(g)
    return paint(g, null, ink, width)
  }
  const period = dash.reduce((a, b) => a + b)
  const gap = dash[dash.length - 1]
  const by = way.lap - STEP / 2
  for (const { on, len, unit, mouths } of way.parts) {
    const k = unit / (Math.max(1, Math.round(unit / period)) * period)
    const half = gap / 2 * k
    // From the middle of a gap to the end, without the last of them if there is only a sliver of it to show.
    const n = Math.floor((len - half - Math.min(0.1, dash[0] * k) + 1e-6) / (period * k)) + (mouths > 1 && by > half ? 2 : 1)
    if (n < 1) continue
    const marks = Array.from({ length: n }, () => dash).flat().map((d) => d * k)
    marks[marks.length - 1] = 99
    g.setLineDash([...(mouths && by > half ? [by - half, half * 2] : [0, (mouths ? by : 0) + half]), ...marks])
    on(g, by)
    paint(g, null, ink, width)
  }
  g.setLineDash([])
}
/** Whole, evenly spaced bands, including on the short lengths cut to fit a machine. */
export function bands(g: G, ink: string, width: number, perCell: number): void {
  if (!way) return
  for (const { on, len } of way.parts) {
    const n = Math.round(len * perCell)
    if (!n) continue
    const pitch = len / n
    // Start and finish in the middle of a gap. The overlap onto a plain run is already painted.
    g.setLineDash([pitch * 0.54, pitch * 0.46])
    g.lineDashOffset = -pitch * 0.23
    on(g, 0)
    paint(g, null, ink, width)
  }
  g.lineDashOffset = 0
  g.setLineDash([])
}
/**
 * The line across the end of a track that stops: as wide as it is, and as thick as the line down its side. It goes just
 * past the end where there may be a rail to go on from there, which is then drawn over it.
 */
export function edge(g: G, ink: string, width: number, lw: number): void {
  for (const [x, y, a, past] of way?.stops ?? []) {
    // A hair over, or what it closes shows through the last pixel of it.
    const at = past ? lw / 2 : 0.012 - lw / 2
    frame(g, x, y, a, () => line(g, ink, lw, [at, -width / 2], [at, width / 2]))
  }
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
