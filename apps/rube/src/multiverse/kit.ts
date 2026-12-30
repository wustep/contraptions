import type { Rng } from '../../../../src/core/rng'
import { clamp } from '../../../../src/core/ease'
import { laneAt, laneTime, type LanePoint, type Pt, type Seg } from '../parts'
import { BEAT, type RealmId } from './atlas'

/**
 * What a realm is made of, and the few drawing words all of them share.
 *
 * The lane is Machine's own (`parts.ts`): a contraption gives the ball's path across its cells as timed segments, in
 * the canonical hand, and the show draws the ball. What is different here is that the balls never stop coming. One
 * comes in every beat, so nothing is drawn from "seconds since the ball": it is drawn from `since(at)`, the seconds
 * since the last ball reached a moment of the lane, which runs round and round. A contraption must be back where it
 * began before the next one lands.
 *
 * Everything is drawn in cells, y down, on a context already scaled, so a line 0.04 wide is 0.04 of a cell at any zoom.
 */

export type G = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
export type { Pt, Seg, LanePoint, Rng }

/** The ball's radius, and the speed it rolls at between things, in cells. */
export const BALL = 0.2
export const V = 1.7
/** The one colour that is the same in every universe. Nothing else in any of them is this blue. */
export const BLUE = '#1f4fe0'

export type Pal = Record<string, string>

/* ------------------------------------------------------------------ lanes */

/** The ball's path through a contraption, said as it goes. `t` is the time so far, to take note of. */
export class Path {
  segs: Seg[] = []
  t = 0
  x: number
  y: number
  constructor(x = -0.5, y = 0) {
    this.x = x
    this.y = y
  }
  /** A segment as it comes. */
  add(seg: Seg): this {
    return this.push(seg)
  }
  private push(seg: Seg): this {
    this.segs.push(seg)
    this.t += seg.dur
    this.x = seg.to[0]
    this.y = seg.to[1]
    return this
  }
  /** Straight to a point at `v` cells a second. */
  to(x: number, y: number, v = V, ease?: Seg['ease']): this {
    return this.push({ from: [this.x, this.y], to: [x, y], dur: Math.max(1e-4, Math.hypot(x - this.x, y - this.y) / v), ease })
  }
  /** Straight to a point in `dur` seconds. */
  in(x: number, y: number, dur: number, ease?: Seg['ease']): this {
    return this.push({ from: [this.x, this.y], to: [x, y], dur, ease })
  }
  /** Straight to a point, the speed going evenly from `v0` to `v1`. */
  ramp(x: number, y: number, v0: number, v1: number): this {
    return this.push({ from: [this.x, this.y], to: [x, y], dur: Math.max(1e-4, Math.hypot(x - this.x, y - this.y) / ((v0 + v1) / 2)), ramp: [v0, v1] })
  }
  /**
   * To a point and to rest there. It comes on at the pace it was going and brakes over the last `over` cells: a ball
   * that eases the whole way at an average of `v` would come in off the track at twice the track's speed.
   */
  stop(x: number, y: number, v = V, over = 0.3): this {
    const far = Math.hypot(x - this.x, y - this.y)
    const f = Math.max(0, 1 - over / far)
    if (f > 0) this.to(this.x + (x - this.x) * f, this.y + (y - this.y) * f, v)
    return this.ramp(x, y, v, 0)
  }
  /** From rest to a point, and up to the track's pace over the first `over` cells of it. */
  start(x: number, y: number, v = V, over = 0.3): this {
    const far = Math.hypot(x - this.x, y - this.y)
    const f = Math.min(1, over / far)
    this.ramp(this.x + (x - this.x) * f, this.y + (y - this.y) * f, 0, v)
    return f < 1 ? this.to(x, y, v) : this
  }
  /** Straight down (or along a slope) to a point, coming to it at `v` already: a ball let go of by a track does not stop at the mouth first. */
  fall(x: number, y: number, v = V, g = 14): this {
    return this.ramp(x, y, v, Math.sqrt(v * v + 2 * g * Math.abs(y - this.y)))
  }
  /** A flight to a point, peaking `arc` cells above the chord. */
  hop(x: number, y: number, dur: number, arc: number): this {
    return this.push({ from: [this.x, this.y], to: [x, y], dur, arc })
  }
  wait(dur: number, hidden = false): this {
    return this.push({ from: [this.x, this.y], to: [this.x, this.y], dur, hidden })
  }
  /** Out of sight to a point: inside something. */
  hide(x: number, y: number, dur: number): this {
    return this.push({ from: [this.x, this.y], to: [x, y], dur, hidden: true })
  }
  /** Along a curve given from 0 to 1, in `dur` seconds, even in time. */
  along(at: (f: number) => Pt, dur: number, n = 24): this {
    for (let i = 1; i <= n; i++) {
      const [x, y] = at(i / n)
      this.push({ from: [this.x, this.y], to: [x, y], dur: dur / n })
    }
    return this
  }
  /**
   * Down and up a curve given from 0 to 1, as a ball does: `v` cells a second at the start of it, gaining on the way
   * down what it loses on the way up. It never quite stops: `least` is as slow as it gets.
   */
  coast(at: (f: number) => Pt, v = V, least = 0.9, n = 40, g = 7): this {
    const y0 = this.y
    let [x, y] = [this.x, this.y]
    for (let i = 1; i <= n; i++) {
      const [bx, by] = at(i / n)
      const speed = Math.sqrt(Math.max(least * least, v * v + 2 * g * ((y + by) / 2 - y0)))
      this.push({ from: [x, y], to: [bx, by], dur: Math.max(1e-4, Math.hypot(bx - x, by - y) / speed) })
      x = bx
      y = by
    }
    return this
  }
  /** Along a curve that is even in length, the speed going evenly from `v0` to `v1`: braking after a drop, or gathering way. */
  run(at: (f: number) => Pt, v0: number, v1: number, n = 24): this {
    let far = 0
    for (let i = 1, a = at(0); i <= 60; i++) { const b = at(i / 60); far += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b }
    return this.along((f) => at((f * (2 * v0 + (v1 - v0) * f)) / (v0 + v1)), (2 * far) / (v0 + v1), n)
  }
  /** Round on something that turns evenly: from one angle to another in `dur` seconds. */
  round(cx: number, cy: number, r: number, a0: number, a1: number, dur: number, ry = r): this {
    return this.along((f) => [cx + Math.cos(a0 + (a1 - a0) * f) * r, cy + Math.sin(a0 + (a1 - a0) * f) * ry], dur, Math.max(8, Math.ceil(Math.abs(a1 - a0) * 9)))
  }
  /** Through points at an even speed. */
  through(pts: Pt[], v = V): this {
    for (const [x, y] of pts) this.to(x, y, v)
    return this
  }
}

/** A smooth way through points, given from 0 to 1 and even in length, for something to go along. */
export function even(pts: Pt[], fine = 14): (f: number) => Pt {
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]
  const on: Pt[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let n = 0; n < fine; n++) {
      const s = n / fine
      const mix = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s)
      on.push([mix(0), mix(1)])
    }
  }
  on.push(pts[pts.length - 1])
  const far = [0]
  for (let i = 1; i < on.length; i++) far.push(far[i - 1] + Math.hypot(on[i][0] - on[i - 1][0], on[i][1] - on[i - 1][1]))
  return (f) => {
    const want = clamp(f) * far[far.length - 1]
    let i = 1
    while (i < far.length - 1 && far[i] < want) i++
    const s = (want - far[i - 1]) / (far[i] - far[i - 1] || 1)
    return [on[i - 1][0] + (on[i][0] - on[i - 1][0]) * s, on[i - 1][1] + (on[i][1] - on[i - 1][1]) * s]
  }
}

/* ------------------------------------------------------------------ contraptions */

/** What a contraption is given on every frame. */
export interface Live {
  /** Where to draw: it is another sheet for what stands in front of the balls, from far off. */
  g: G
  pal: Pal
  /** Lane seconds between one ball and the next. */
  T: number
  /** Lane seconds since the last ball came in. */
  tau: number
  /** Cells of track it stands on. */
  n: number
  /** -1 when it is drawn turned round: undo it for writing. */
  flip: 1 | -1
  /** Seconds on the plain clock, for what moves whether or not a ball comes. */
  clock: number
  /** There is no track to finish off its rail where it comes in, or where it goes out: only another machine. */
  first: boolean
  last: boolean
  /** Whether it has run a rail right up to where it goes out. */
  led?: boolean
  /** Lane seconds since a ball last reached `at`, from 0 to T. */
  since(at: number): number
  /** Lane seconds until a ball next reaches `at`, from T to 0. */
  until(at: number): number
  /** Every ball inside now, the newest first: where it is, and how long it has been in. */
  each(fn: (p: LanePoint, age: number) => void): void
  /** The same, with those that are not in yet by `before` seconds and those that have been gone for up to `after`. */
  near(before: number, after: number, fn: (p: Pt, age: number) => void): void
  /** Where a ball is `age` seconds in. */
  at(age: number): LanePoint
  /** How many have reached `at` by now, from some number: so that what goes round by a notch a beat keeps its colours. */
  count(at: number, by?: 'playback'): number
}

export interface Built<S> {
  path: Path
  s: S
}

/**
 * A contraption. `on` lists the turns of track it can stand on, as headings: the way in, then the way out of each
 * cell, with R for the way it faces ('RRR' is two cells along, 'RRURR' climbs one across four, 'UUU' is two cells
 * straight up). The way in is half a cell before the first cell's centre, which is its origin.
 */
export interface Contraption<S = unknown> {
  name: string
  on: string[]
  weight?: number
  /** One of its realm's great works: it is put down first, and the track is led to it. */
  big?: boolean
  /** The mechanism, where another realm has the same one in its own hand: the two are kept apart on the plane. */
  kind?: string
  /** It keeps the beat itself (its T is always 2), and may not be run faster or slower to help a track along. */
  firm?: boolean
  /** Cells beside the track it needs to itself, from its origin. Off the panel does not count as free. */
  clear?(on: string): Pt[]
  /** Cells it leans over: a track may go there, but no other machine, and nothing is hung there; and they have to be in the universe. */
  leans?(on: string): Pt[]
  /** Cells that just the tip of it reaches: they have to be in the universe too, and another machine there is to be avoided, if it can be. */
  tips?(on: string): Pt[]
  /** It stands on legs, which come down into the cells under it: another machine there is to be avoided as well. */
  legs?: boolean
  /** Cells that some of the body of it is in without needing them: outside the universe it would be cut off there, so it is stood elsewhere if it can be. */
  spills?(on: string): Pt[]
  /** Where it has next to no track of its own: another such end hard up against it leaves a scrap between them, a box in the air, so they are kept apart if they can be. */
  scraps?: 'in' | 'out' | 'both'
  make(rng: Rng, on: string): Built<S>
  draw(l: Live, s: S): void
  /** What stands in front of the ball. */
  over?(l: Live, s: S): void
}

export const contraption = <S>(c: Contraption<S>): Contraption<any> => c as Contraption<any>

/** The cells a turn of track goes through, from its first. */
export function cellsOf(on: string): Pt[] {
  const out: Pt[] = [[0, 0]]
  for (let i = 1; i < on.length - 1; i++) {
    const [x, y] = out[out.length - 1]
    const [dx, dy] = STEP[on[i]]
    out.push([x + dx, y + dy])
  }
  return out
}
export const STEP: Record<string, Pt> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] }

/** Where the ball leaves a turn of track. */
export function exitOf(on: string): Pt {
  const cells = cellsOf(on)
  const [x, y] = cells[cells.length - 1]
  const [dx, dy] = STEP[on[on.length - 1]]
  return [x + dx / 2, y + dy / 2]
}

/** The cells straight above or below a run along: what a tall thing on it needs. */
export const row = (n: number, dy: number, from = 0): Pt[] => Array.from({ length: n }, (_, i) => [from + i, dy] as Pt)
/** What is left of the block that a step up is cut out of: over the way in, and under the way out. */
export const corners = (on: string): Pt[] => [...(on.startsWith('RR') ? [[0, -1] as Pt] : []), ...(on.endsWith('RR') ? [[on.startsWith('RR') ? 2 : 1, 0] as Pt] : [])]
export const runOf = (on: string): number => on.length - 1

export function live(g: G, pal: Pal, segs: Seg[], dur: number, T: number, tau: number, n: number, flip: 1 | -1, clock: number, first = false, last = false, playback = clock): Live {
  const lane = { segs, fire: 0 }
  const m = (v: number) => ((v % T) + T) % T
  return {
    g, pal, T, tau, n, flip, clock, first, last,
    since: (at) => m(tau - at),
    until: (at) => T - m(tau - at),
    each(fn) {
      for (let age = m(tau); age < dur; age += T) fn(laneAt(lane, age), age)
    },
    near(before, after, fn) {
      const [a, z] = [segs[0].from, segs[segs.length - 1]]
      const [ix, iy] = a[0] ? [1, 0] : [0, a[1] > 0 ? -1 : 1]
      // It goes out by whichever side of a cell that is.
      const side = Math.abs(z.to[0] % 1) === 0.5
      const [ox, oy] = side ? [Math.sign(z.to[0] - z.from[0]) || 1, 0] : [0, Math.sign(z.to[1] - z.from[1]) || 1]
      for (let age = m(tau) - T * Math.ceil(before / T); age < dur + after; age += T) {
        if (age <= -before) continue
        if (age < 0) fn([a[0] + ix * V * age, a[1] + iy * V * age], age)
        else if (age < dur) { const { x, y } = laneAt(lane, age); fn([x, y], age) } else fn([z.to[0] + ox * V * (age - dur), z.to[1] + oy * V * (age - dur)], age)
      }
    },
    at: (age) => laneAt(lane, age),
    // A score belongs to a particular ball, even while the ambient clock runs through a pause.
    count: (at, by) => Math.floor((by === 'playback' ? playback : clock) / BEAT - m(tau - at) / T + 1e-6),
  }
}
export const timeOf = (segs: Seg[]): number => laneTime({ segs, fire: 0 })

/* ------------------------------------------------------------------ realms */

/** A stretch of plain track, for a realm to draw: cells in order, with the heading in and out of each. */
export interface Run {
  cells: { x: number; y: number; in: number; out: number; half?: 'in' | 'out' }[]
  /** What it comes from and goes to. Where that is a contraption the track stops short, and wants finishing off. */
  head: 'door' | 'hole' | 'stand'
  tail: 'door' | 'hole' | 'stand'
}

/** A picture for the ground nothing runs over. Drawn from its box's top left, in cells. */
export interface Prop {
  w: number
  h: number
  weight?: number
  /** At most this many in a universe. */
  max?: number
  /** How often its place is left clear after all, of 1. A small one's is nearly every other time. */
  skip?: number
  /** All line or lettering, with no ground of its own: kept off a side that a neighbour has got over. */
  bare?: boolean
  /** The first and the last row it may hang from, where the ground is a view of somewhere: a tree is not to stand in the sky. */
  rows?: [number, number]
  /** What it is a picture of, if a contraption is one too: a universe wants no second of a thing, moving or still. */
  of?: string
  draw(g: G, pal: Pal, rng: Rng, w: number, h: number): void
  /** What of it moves: drawn over it on every frame, with the same dice every time. */
  live?(g: G, pal: Pal, clock: number, rng: Rng, w: number, h: number): void
}

/** A picture where it hangs. */
export interface Hung {
  p: Prop
  x: number
  y: number
  seed: string
}

export interface BallLook {
  x: number
  y: number
  r: number
  spin: number
  /** Out along its way as it goes through a door. */
  stretch: number
  angle: number
}

export interface Realm {
  id: RealmId
  /** What the place is, on the label. */
  school: string
  /** The two halves of its names: the kind of place, and what it is of. */
  names: [string[], string[]]
  pals: Pal[]
  kit: Contraption<any>[]
  /** The ground, before anything stands on it. Baked. */
  ground(g: G, pal: Pal, rng: Rng, world: Ground): void
  /** Plain track. Baked. */
  track(g: G, pal: Pal, run: Run, rng: Rng): void
  props: Prop[]
  /** Paints that take a while to mix, and are then kept: for whoever has the time to have them mixed before they are wanted. */
  paints?: ((g: G) => unknown)[]
  /** Whether the ground has a border of its own along the head and the foot: `bare` pictures keep off that too. */
  frieze?: true
  /** What moves on its own behind the machines. */
  weather?(g: G, pal: Pal, clock: number, rng: Rng): void
  ball(g: G, b: BallLook, pal: Pal): void
  /** The door's ring on this side of the border: its fill and its line, and what is beaded round it. */
  ring: { fill: string; ink: string; lw: number; bead?: string; n?: number; shape?: 'square' | 'pixel' }
}

export interface Ground {
  /** Whether a cell has no track or contraption on it. */
  free(x: number, y: number): boolean
  runs: Run[]
  /** Pixels in a cell: for a texture that is made of dots, not of lines. */
  scale: number
  /** The part of it that is to be seen, in cells, if that is not all: what is outside it need not be painted. */
  sight?: { x0: number; y0: number; x1: number; y1: number }
}

export const pick = (pal: Pal, name: string): string => pal[name] ?? '#ff00ff'

/* ------------------------------------------------------------------ drawing */

export const TAU = Math.PI * 2

export function paint(g: G, fill: string | CanvasGradient | CanvasPattern | null, ink?: string | CanvasGradient | null, lw = 0.04): void {
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (ink) {
    g.strokeStyle = ink
    g.lineWidth = lw
    g.stroke()
  }
}
export function disc(g: G, x: number, y: number, r: number): G {
  g.beginPath()
  g.arc(x, y, Math.max(0, r), 0, TAU)
  return g
}
export function oval(g: G, x: number, y: number, rx: number, ry: number, a = 0): G {
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU)
  return g
}
export function poly(g: G, pts: Pt[], close = true): G {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  if (close) g.closePath()
  return g
}
/** A smooth curve through points. */
export function curve(g: G, pts: Pt[], close = false): G {
  g.beginPath()
  curveOn(g, pts, close)
  return g
}
export function curveOn(g: G, pts: Pt[], close = false): void {
  const n = pts.length
  const at = (i: number) => (close ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))])
  g.moveTo(pts[0][0], pts[0][1])
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1])
  }
  if (close) g.closePath()
}
export function line(g: G, ink: string, lw: number, ...pts: Pt[]): void {
  poly(g, pts, false)
  paint(g, null, ink, lw)
}
export function rect(g: G, x: number, y: number, w: number, h: number, fill: string | null, ink?: string | null, lw = 0.04): void {
  g.beginPath()
  g.rect(x, y, w, h)
  paint(g, fill, ink, lw)
}
export function round(g: G, x: number, y: number, w: number, h: number, r: number): G {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  return g
}
/** Draw inside a moved, turned, scaled frame. */
export function frame(g: G, x: number, y: number, a: number, fn: () => void, sx = 1, sy = sx): void {
  g.save()
  g.translate(x, y)
  if (a) g.rotate(a)
  if (sx !== 1 || sy !== 1) g.scale(sx, sy)
  fn()
  g.restore()
}
/** Writing, the right way round whichever way the thing it is on faces. */
export function say(g: G, text: string, x: number, y: number, size: number, font: string, fill: string, flip: 1 | -1 = 1, ink?: string, lw = 0.05): void {
  g.save()
  g.translate(x, y)
  g.scale(flip * size / 100, size / 100)
  g.font = font.replace('$', '100px')
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (ink) {
    g.strokeStyle = ink
    g.lineWidth = (lw / size) * 100
    g.lineJoin = 'round'
    g.strokeText(text, 0, 0)
  }
  g.fillStyle = fill
  g.fillText(text, 0, 0)
  g.restore()
}

/** The size that writing has to be to go into a width. */
export function fit(g: G, text: string, font: string, w: number, most: number): number {
  g.save()
  g.font = font.replace('$', '100px')
  const size = Math.min(most, (w / g.measureText(text).width) * 100)
  g.restore()
  return size
}

/** Where the elbow is, of an arm from `a` to `b`: `l1` to it and `l2` from it, bent to the `side`. */
export function elbow(a: Pt, b: Pt, l1: number, l2: number, side: 1 | -1): Pt {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const d = Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, Math.hypot(dx, dy)))
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)
  const at = Math.atan2(dy, dx) + side * Math.acos(c)
  return [a[0] + Math.cos(at) * l1, a[1] + Math.sin(at) * l1]
}
/** An arm or a leg, as a bent line. */
export function limb(g: G, a: Pt, b: Pt, l1: number, l2: number, side: 1 | -1, ink: string, lw: number): void {
  line(g, ink, lw, a, elbow(a, b, l1, l2, side), b)
}

/** 0 to 1 over [a, b], held outside it. */
export const ramp01 = (t: number, a: number, b: number): number => clamp((t - a) / (b - a))
export const smooth = (x: number): number => x * x * (3 - 2 * x)
/** Out and back: up over `up` seconds from 0, down by `end`. */
export const kick = (t: number, up: number, end: number): number => (t < up ? smooth(clamp(t / up)) : 1 - smooth(clamp((t - up) / (end - up))))
/** How large a word is that was said `t` seconds ago and is over by `end`: up at once, and away to nothing. */
export const said = (t: number, end: number): number => (t >= end ? 0 : (0.6 + 0.4 * smooth(clamp(t / 0.09))) * (1 - ramp01(t, end - 0.14, end) ** 2))
/** A blow dying away: a swing that rings `n` times over `end` seconds. */
export const wobble = (t: number, end: number, n = 3): number => (t > end ? 0 : Math.sin((t / end) * n * TAU) * (1 - t / end) ** 2)

/** The middle of the track through a run, `off` to the right of the way it goes, as one path. */
export function runPath(g: G, run: Run, off = 0): G {
  g.beginPath()
  runOn(g, run, off)
  return g
}
const HX = [1, 0, -1, 0]
const HY = [0, 1, 0, -1]
export function runOn(g: G, run: Run, off = 0): void {
  run.cells.forEach((c, i) => {
    // The right hand of a heading, y down.
    const nx = (d: number) => -HY[d] * off
    const ny = (d: number) => HX[d] * off
    const sx = c.x - (c.half === 'out' ? 0 : HX[c.in] / 2)
    const sy = c.y - (c.half === 'out' ? 0 : HY[c.in] / 2)
    const ex = c.x + (c.half === 'in' ? 0 : HX[c.out] / 2)
    const ey = c.y + (c.half === 'in' ? 0 : HY[c.out] / 2)
    if (!i) g.moveTo(sx + nx(c.in), sy + ny(c.in))
    if (c.in === c.out || c.half) g.lineTo(ex + nx(c.out), ey + ny(c.out))
    else {
      const cx = sx + HX[c.out] / 2
      const cy = sy + HY[c.out] / 2
      const a0 = Math.atan2(sy - cy, sx - cx)
      const right = ((c.out - c.in + 4) & 3) === 1
      g.arc(cx, cy, 0.5 + (right ? -off : off), a0, a0 + (right ? 1 : -1) * (Math.PI / 2), !right)
    }
  })
}
/** Where a stretch of track stops at a contraption, and the way out of its end there: for a lip, a cap, a tied-off vine. That is back along it at the start, so what is `off` to one side of the track is `off * side` there. */
export function ends(run: Run, fn: (x: number, y: number, a: number, side: 1 | -1) => void): void {
  const a = run.cells[0]
  const b = run.cells[run.cells.length - 1]
  if (a && run.head === 'stand') fn(a.x - HX[a.in] / 2, a.y - HY[a.in] / 2, Math.atan2(-HY[a.in], -HX[a.in]), -1)
  if (b && run.tail === 'stand') fn(b.x + HX[b.out] / 2, b.y + HY[b.out] / 2, Math.atan2(HY[b.out], HX[b.out]), 1)
}
/**
 * A run in stretches, each with the side of it that a rail goes: under the ball wherever it runs level, whichever way that
 * is, since that is where the machines have theirs. Where the track turns back on itself the rail changes sides on the way
 * down, and both stretches end there, tied off as at a contraption.
 */
export function under(run: Run): { run: Run; side: 1 | -1 }[] {
  const { cells } = run
  const sides = cells.map((c) => (c.in === 0 || c.out === 0 ? 1 : c.in === 2 || c.out === 2 ? -1 : 0))
  const out: { run: Run; side: 1 | -1 }[] = []
  let from = 0
  let side = sides.find((s) => s) ?? 1
  for (let i = 1, last = 0; i < cells.length; i++) {
    if (!sides[i]) continue
    if (sides[i] !== side) {
      const cut = Math.ceil((last + i + 1) / 2)
      out.push({ run: { cells: cells.slice(from, cut), head: from ? 'stand' : run.head, tail: 'stand' }, side: side as 1 | -1 })
      from = cut
      side = sides[i]
    }
    last = i
  }
  out.push({ run: { cells: cells.slice(from), head: from ? 'stand' : run.head, tail: run.tail }, side: side as 1 | -1 })
  return out
}
/** Every so many cells along a run: where, and which way it is going. */
export function runMarks(run: Run, gap: number, fn: (x: number, y: number, a: number, i: number) => void, from = gap / 2): void {
  let left = from
  let n = 0
  for (const c of run.cells) {
    const turn = c.in !== c.out && !c.half
    const len = c.half ? 0.5 : turn ? Math.PI / 4 : 1
    while (left < len) {
      const f = left / len
      if (!turn) {
        const s = c.half === 'out' ? f / 2 : c.half === 'in' ? f / 2 - 0.5 : f - 0.5
        fn(c.x + HX[c.in] * s, c.y + HY[c.in] * s, Math.atan2(HY[c.in], HX[c.in]), n)
      } else {
        const [x, y, a] = bend(c, f)
        fn(x, y, a, n)
      }
      n++
      left += gap
    }
    left -= len
  }
}
/** `f` of the way round a corner cell. */
export function bend(c: { x: number; y: number; in: number; out: number }, f: number): [number, number, number] {
  const cx = c.x - HX[c.in] / 2 + HX[c.out] / 2
  const cy = c.y - HY[c.in] / 2 + HY[c.out] / 2
  const right = ((c.out - c.in + 4) & 3) === 1
  const a0 = Math.atan2(-HY[c.out], -HX[c.out])
  const a = a0 + (right ? 1 : -1) * f * (Math.PI / 2)
  return [cx + Math.cos(a) / 2, cy + Math.sin(a) / 2, a + (right ? 1 : -1) * (Math.PI / 2)]
}

/* ------------------------------------------------------------------ textures */

export function makeCanvas(w: number, h: number): OffscreenCanvas | HTMLCanvasElement {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return c
}
export const ctxOf = (c: OffscreenCanvas | HTMLCanvasElement): G => c.getContext('2d', { willReadFrequently: false }) as G

/** Clouds of light and dark over a box, in cells: noise drawn small and let blur as it is drawn large. */
export function clouds(g: G, rng: Rng, w: number, h: number, dark: string, light: string, alpha: number, octaves: [number, number][] = [[3, 1], [9, 0.6], [28, 0.4]]): void {
  g.save()
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'high'
  for (const [n, a] of octaves) {
    const nw = Math.ceil(n)
    const nh = Math.max(2, Math.ceil((n * h) / w))
    const c = makeCanvas(nw, nh)
    const s = ctxOf(c)
    for (let y = 0; y < nh; y++) {
      for (let x = 0; x < nw; x++) {
        const v = rng.next()
        s.globalAlpha = Math.abs(v - 0.5) * 2
        s.fillStyle = v < 0.5 ? dark : light
        s.fillRect(x, y, 1, 1)
      }
    }
    g.globalAlpha = alpha * a
    // Past the edge, so the blur has something to run into.
    g.drawImage(c as CanvasImageSource, -w * 0.04, -h * 0.04, w * 1.08, h * 1.08)
  }
  g.restore()
}

/** A throw that mostly lands near 0, and seldom past 2 either way. */
export const bell = (rng: Rng): number => (rng.next() + rng.next() + rng.next() + rng.next() - 2) * 1.7

/** Specks. */
export function specks(g: G, rng: Rng, w: number, h: number, n: number, r: [number, number], fills: string[], alpha = 1): void {
  g.save()
  g.globalAlpha = alpha
  for (let i = 0; i < n; i++) {
    g.fillStyle = rng.pick(fills)
    disc(g, rng.next() * w, rng.next() * h, rng.range(r[0], r[1])).fill()
  }
  g.restore()
}

/** A crack wandering across from a point. */
export function crack(g: G, rng: Rng, x: number, y: number, a: number, len: number, ink: string, lw: number): void {
  const pts: Pt[] = [[x, y]]
  let at = a
  for (let i = 0; i < len / 0.12; i++) {
    at += rng.range(-0.5, 0.5)
    x += Math.cos(at) * 0.12
    y += Math.sin(at) * 0.12
    pts.push([x, y])
    if (rng.bool(0.05) && len > 0.8) crack(g, rng, x, y, at + rng.sign() * 0.9, len * 0.4, ink, lw * 0.7)
  }
  line(g, ink, lw, ...pts)
}

/* ------------------------------------------------------------------ the ball */

/**
 * It is one ball, and it is the same one everywhere: this blue, this size, lit from the upper left, with one pale
 * sliver in it that turns as it rolls. A realm says only what it is drawn with. It is the quietest thing in any of
 * them, and the only thing that is in all of them, which is why it can be followed.
 */

/** What is on a ball, so that it is seen to roll: drawn about its middle, `r` to its edge. */
export type Mark = (g: G, r: number) => void
/** The sliver: a thin lune from rim to rim, off the middle. */
export const sliver = (ink = 'rgba(178,202,255,0.6)', w = 0.17): Mark => (g, r) => {
  g.beginPath()
  g.moveTo(-r * 0.84, -r * 0.08)
  g.quadraticCurveTo(0, r * (0.66 + w), r * 0.84, -r * 0.08)
  g.quadraticCurveTo(0, r * (0.66 - w), -r * 0.84, -r * 0.08)
  g.fillStyle = ink
  g.fill()
}
const SLIVER = sliver()

/** Inside the ball, squeezed the way it is going if it is, with the edge to cut whatever is drawn. */
export function inBall(g: G, b: BallLook, body: string | CanvasPattern, fn: (g: G, r: number) => void): void {
  g.save()
  g.translate(b.x, b.y)
  if (b.stretch !== 1) {
    g.rotate(b.angle)
    g.scale(b.stretch, 1)
    g.rotate(-b.angle)
  }
  disc(g, 0, 0, b.r)
  g.fillStyle = body
  g.fill()
  g.save()
  g.clip()
  fn(g, b.r)
  g.restore()
  g.restore()
}
/** What is on it, turned as far as it has rolled. */
export function turned(g: G, b: BallLook, mark: Mark): void {
  g.save()
  g.rotate(b.spin)
  mark(g, b.r)
  g.restore()
}
/** Its edge. */
export function rim(g: G, b: BallLook, ink: string, lw: number, out = 0): void {
  disc(g, b.x, b.y, b.r + out)
  paint(g, null, ink, lw)
}
/** The side of it that is away from the light. */
export function shade(g: G, r: number, ink = 'rgba(8,20,96,0.34)'): void {
  g.fillStyle = ink
  g.beginPath()
  g.arc(0, 0, r * 1.02, 0, TAU)
  g.arc(-r * 0.2, -r * 0.22, r * 0.94, 0, TAU, true)
  g.fill()
}
/** And the light itself. */
export function gleam(g: G, r: number, ink = 'rgba(255,255,255,0.82)'): void {
  g.fillStyle = ink
  oval(g, -r * 0.38, -r * 0.44, r * 0.2, r * 0.115, -0.72).fill()
}

/** The ball as glass. */
export function glass(g: G, b: BallLook, ink?: string, lw = 0.03, mark: Mark = SLIVER): void {
  inBall(g, b, BLUE, (h, r) => {
    turned(h, b, mark)
    shade(h, r)
    gleam(h, r)
  })
  if (ink) rim(g, b, ink, lw)
}
/** The ball as flat paint. */
export function flat(g: G, b: BallLook, ink?: string, lw = 0.03, mark: Mark = SLIVER): void {
  inBall(g, b, BLUE, (h) => turned(h, b, mark))
  if (ink) rim(g, b, ink, lw)
}
