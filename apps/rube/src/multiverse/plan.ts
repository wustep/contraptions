import { makeRng, type Rng } from '../../../../src/core/rng'
import { laneAt, type LanePoint, type Pt, type Seg } from '../parts'
import { BEAT, DX, DY, H, PH, PW, SHORT, W, back, dealOf, hash, turnOf, type Atlas, type Dir, type Door, type RealmId } from './atlas'
import { BALL, TAU, V, bend, cellsOf, timeOf, type Contraption, type Pal, type Realm, type Run } from './kit'
import { over } from './fringe'
import { REALMS } from './realms'

/**
 * One universe, made from its place on the plane.
 *
 * The atlas has said where its four doors are and which way the balls go, and it has been cast: what colours it is in,
 * and which of its realm's great works it has, so that it is not the same as the last one of its kind. What is left is
 * to lay two tracks across a grid of cells so that they never touch, and to stand the contraptions along them. The
 * great work goes down first, anywhere there is room, and the track is led to it; the small ones go wherever the track
 * happens to turn their way. It is done a few dozen times over and the liveliest is kept: the one with the most
 * different machines, the least plain climbing, and a good clear piece of ground left for a picture.
 *
 * Then the time is fitted. A track takes as long as it takes, but a ball has to be in the far door on that door's part
 * of the beat, so it is run a few per cent faster or slower until it is. That is all the timekeeping there is: every
 * ball in the plane is where it is by the clock alone.
 */

export interface TrackCell {
  x: number
  y: number
  in: Dir
  out: Dir
  /** At a wormhole the ball only goes to the middle, or only comes from it. */
  half?: 'in' | 'out'
}

export interface Placed {
  c: Contraption<any>
  on: string
  /** Its first cell. */
  x: number
  y: number
  flip: 1 | -1
  n: number
  segs: Seg[]
  s: unknown
  /** Lane seconds through it. */
  dur: number
  /** Clock seconds from the start of the track, and lane seconds to a clock second in it. */
  start: number
  rate: number
  cells: Pt[]
  /** The machine straight before it, and whether there is one straight after, with no track between. */
  prev?: Placed
  next?: boolean
}

/** A thing on a track: when a ball comes to it and how long it is there, by the clock, and how long it would like to be. */
type Item = { start: number; dur: number; lane: number; roll?: number; turn?: number; rolled?: number[] } & ({ placed: Placed; cell?: undefined } | { cell: TrackCell; placed?: undefined })

/** Where a track begins or ends: at a door, or at the wormhole. */
export type End = { side: Dir; door: Door } | null

export interface Track {
  from: End
  to: End
  cells: TrackCell[]
  items: Item[]
  /** Seconds after the beat that a ball sets out. */
  phase: number
  /** Clock seconds from end to end: a whole number of beats and the two doors' difference. */
  dur: number
  /** How much faster than it would like to the ball goes, wherever it can be hurried. */
  rate: number
  /** The number of the beat a ball comes out on, less the one it went in on. */
  beats: number
}

export interface Universe {
  i: number
  j: number
  realm: Realm
  pal: Pal
  name: string
  tracks: Track[]
  /** Every contraption, with the track it is on. */
  stands: { placed: Placed; track: Track }[]
  runs: Run[]
  /** Cells with nothing on them, by row. */
  free: boolean[]
  hole: { x: number; y: number; to: [number, number] } | null
  /** The sides that the neighbours have got over, by heading. */
  crossed: [boolean, boolean, boolean, boolean]
  seed: string
  /** Which of the ways it was tried in is this one. */
  lay: number
}

export const HOLE = 0.72

const at = (x: number, y: number) => y * W + x
const within = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H

/** The cell a side's door opens on. */
const doorCell = (side: Dir, door: Door): Pt => (side === 0 ? [W - 1, door.at] : side === 1 ? [door.at, H - 1] : side === 2 ? [0, door.at] : [door.at, 0])

const STATES = W * H * 4
const dist = new Float32Array(STATES)
const prev = new Int16Array(STATES)
const done = new Uint8Array(STATES)
const heap: number[] = []
function push(v: number): void {
  let i = heap.push(v) - 1
  while (i) {
    const up = (i - 1) >> 1
    if (dist[heap[up]] <= dist[v]) break
    heap[i] = heap[up]
    i = up
  }
  heap[i] = v
}
function pop(): number {
  const top = heap[0]
  const v = heap.pop()!
  const n = heap.length
  if (!n) return top
  let i = 0
  for (;;) {
    let c = 2 * i + 1
    if (c >= n) break
    if (c + 1 < n && dist[heap[c + 1]] < dist[heap[c]]) c++
    if (dist[heap[c]] >= dist[v]) break
    heap[i] = heap[c]
    i = c
  }
  heap[i] = v
  return top
}

/** The cheapest way from a cell to a cell over random ground, keeping off what is taken. Turning costs. */
function route(taken: Uint8Array, a: Pt, da: Dir, b: Pt, db: Dir): TrackCell[] | null {
  if (taken[at(...a)] || taken[at(...b)]) return null
  dist.fill(Infinity)
  prev.fill(-1)
  done.fill(0)
  heap.length = 0
  // A state is a cell and the heading a ball comes into it on.
  const s0 = at(...a) * 4 + da
  dist[s0] = cost[at(...a)]
  push(s0)
  let end = -1
  while (heap.length) {
    const u = pop()
    if (done[u]) continue
    done[u] = 1
    const cell = u >> 2
    const d = (u & 3) as Dir
    const x = cell % W
    const y = (cell - x) / W
    if (x === b[0] && y === b[1] && db !== back(d)) { end = u; break }
    for (let e = 0; e < 4; e++) {
      if (e === back(d)) continue
      const nx = x + DX[e]
      const ny = y + DY[e]
      if (!within(nx, ny) || taken[at(nx, ny)]) continue
      const v = at(nx, ny) * 4 + e
      const c = dist[u] + cost[at(nx, ny)] + (e === d ? 0 : 0.75)
      if (c < dist[v]) { dist[v] = c; prev[v] = u; push(v) }
    }
  }
  if (end < 0) return null
  const out: TrackCell[] = []
  let leaving = db
  const seen = new Set<number>()
  for (let u = end; u >= 0; u = prev[u]) {
    const cell = u >> 2
    if (seen.has(cell)) return null
    seen.add(cell)
    out.push({ x: cell % W, y: Math.floor(cell / W), in: (u & 3) as Dir, out: leaving })
    leaving = (u & 3) as Dir
  }
  return out.reverse()
}

/** Ground to find a way over: how hard each cell of it is to cross. */
const cost = new Float32Array(W * H)
/** A way that goes by somewhere else first, so a track sees something of the place. */
function wander(rng: Rng, taken: Uint8Array, a: Pt, da: Dir, b: Pt, db: Dir): TrackCell[] | null {
  for (let i = 0; i < cost.length; i++) cost[i] = 0.25 + 3 * rng.next() ** 3
  if (rng.bool(0.6)) {
    const via: Pt = [rng.int(0, W), rng.int(0, H)]
    const heading = rng.int(0, 4) as Dir
    if (!taken[at(...via)] && !(via[0] === b[0] && via[1] === b[1]) && !(via[0] === a[0] && via[1] === a[1])) {
      const one = route(taken, a, da, via, heading)
      if (one) {
        const rest = Uint8Array.from(taken)
        for (const c of one) rest[at(c.x, c.y)] = 1
        const next: Pt = [via[0] + DX[heading], via[1] + DY[heading]]
        if (within(...next) && !rest[at(...next)]) {
          const two = route(rest, next, heading, b, db)
          if (two) return [...one, ...two]
        }
      }
    }
  }
  return route(taken, a, da, b, db)
}

const LETTER = ['R', 'D', 'L', 'U'] as const

interface Draft {
  ways: { items: (Stand | TrackCell)[] }[]
  taken: Uint8Array
  score: number
  /** Whether it will do: something to look at, and no ball run so fast or so slow that it shows. */
  sound: boolean
  hole: Universe['hole']
}

/** What a contraption takes up, turned one way, about its first cell; places are x, y, x, y. */
export interface Shape {
  c: Contraption<any>
  on: string
  flip: 1 | -1
  own: TrackCell[]
  clear: number[]
  /** The two together. */
  all: number[]
  /** What it only leans over: a track may go there, but no other machine, nor the border, which would have its head off. */
  over: number[]
  /** What just the tip of it reaches, and where its legs come down to: another machine there is only to be avoided. */
  tips: number[]
  legs: number[]
  /** Where the border would cut something off it. */
  spills: number[]
  /** The cells that a ball comes from and goes to. */
  ends: number[]
  /** The middle of the track it stands on. */
  mid: Pt
  /** Where its first cell can be for all of that to be on the grid. */
  x0: number
  x1: number
  y0: number
  y1: number
  /** Lane seconds through it, near enough: some of them are a little different every time. */
  dur: number
}
const HEAD: Record<string, Dir> = { R: 0, D: 1, L: 2, U: 3 }
const turned = (m: string, flip: 1 | -1): Dir => {
  const d = HEAD[m]
  return flip < 0 && (d === 0 || d === 2) ? back(d) : d
}
const shapes = new Map<Contraption<any>, Shape[]>()
/** Every way of turning one: each turn of track it takes, to the right and then to the left. */
export function shapesOf(c: Contraption<any>): Shape[] {
  let known = shapes.get(c)
  if (known) return known
  known = c.on.flatMap((on) => ([1, -1] as const).map((flip): Shape => {
    const own = cellsOf(on).map(([x, y], k) => ({ x: flip * x, y, in: turned(on[k], flip), out: turned(on[k + 1], flip) }))
    const clear = (c.clear?.(on) ?? []).flatMap(([x, y]) => [flip * x, y])
    const all = [...own.flatMap((q) => [q.x, q.y]), ...clear]
    const [first, last] = [own[0], own[own.length - 1]]
    const ends = [first.x - DX[first.in], first.y - DY[first.in], last.x + DX[last.out], last.y + DY[last.out]]
    const over = (c.leans?.(on) ?? []).flatMap(([x, y]) => [flip * x, y])
    const tips = (c.tips?.(on) ?? []).flatMap(([x, y]) => [flip * x, y])
    const legs = c.legs ? own.flatMap((q) => [q.x, q.y + 1]).filter((_, i, l) => !holds([...all, ...over], l[i & ~1], l[i | 1])) : []
    const spills = (c.spills?.(on) ?? []).flatMap(([x, y]) => [flip * x, y])
    const reach = [...all, ...ends, ...over, ...tips]
    const xs = reach.filter((_, i) => i % 2 === 0)
    const ys = reach.filter((_, i) => i % 2)
    const mid: Pt = [own.reduce((a, q) => a + q.x, 0) / own.length, own.reduce((a, q) => a + q.y, 0) / own.length]
    return { c, on, flip, own, clear, all, over, tips, legs, spills, ends, mid, x0: -Math.min(...xs), x1: W - 1 - Math.max(...xs), y0: -Math.min(...ys), y1: H - 1 - Math.max(...ys), dur: timeOf(c.make(makeRng(c.name), on).path.segs) }
  }))
  shapes.set(c, known)
  return known
}
/** Whether any of these places, from (x, y), is off the grid or taken. */
function shut(places: number[], x: number, y: number, taken: Uint8Array): boolean {
  for (let k = 0; k < places.length; k += 2) if (!within(x + places[k], y + places[k + 1]) || taken[at(x + places[k], y + places[k + 1])]) return true
  return false
}

const holds = (places: number[], x: number, y: number): boolean => places.some((v, k) => !(k & 1) && v === x && places[k + 1] === y)
/** A contraption on a grid: how it is turned, and where. */
export interface Stand {
  shape: Shape
  x: number
  y: number
}
const isStand = (x: Stand | TrackCell): x is Stand => 'shape' in x
const ownCells = ({ shape, x, y }: Stand): TrackCell[] => shape.own.map((q) => ({ ...q, x: x + q.x, y: y + q.y }))
/** What there is of the machines in a cell: one stands in it or has it to itself, one leans over it, one just touches it. */
const STANDS = 1
const LEANS = 2
const TOUCHES = 4
/** What it needs clear is not to be built on, and what else it reaches is noted. */
function claim({ shape, x, y }: Stand, taken: Uint8Array, about: Uint8Array): void {
  const { all, clear, over, tips, legs } = shape
  for (let k = 0; k < clear.length; k += 2) taken[at(x + clear[k], y + clear[k + 1])] = 2
  for (let k = 0; k < all.length; k += 2) about[at(x + all[k], y + all[k + 1])] |= STANDS
  for (let k = 0; k < over.length; k += 2) about[at(x + over[k], y + over[k + 1])] |= LEANS
  for (const some of [tips, legs]) for (let k = 0; k < some.length; k += 2) if (within(x + some[k], y + some[k + 1])) about[at(x + some[k], y + some[k + 1])] |= TOUCHES
}
/** How well a machine gets on with those about it here: not at all where one leans over another, and not well where one touches another. */
function room({ all, over, tips, legs }: Shape, x: number, y: number, about: Uint8Array): number {
  let w = 1
  for (let k = 0; k < all.length; k += 2) {
    const v = about[at(x + all[k], y + all[k + 1])]
    if (v & LEANS) return 0
    if (v & TOUCHES) w = 0.15
  }
  for (let k = 0; k < over.length; k += 2) if (!within(x + over[k], y + over[k + 1]) || about[at(x + over[k], y + over[k + 1])] & STANDS) return 0
  for (const some of [tips, legs]) for (let k = 0; k < some.length; k += 2) {
    const [a, b] = [x + some[k], y + some[k + 1]]
    if (within(a, b)) w = about[at(a, b)] & STANDS ? 0.15 : w
    else if (some === tips) return 0
  }
  return w
}

function build(rng: Rng, o: Stand): Placed {
  const { c, on, flip } = o.shape
  const { path, s } = c.make(rng, on)
  const cells = ownCells(o).map((q): Pt => [q.x, q.y])
  return { c, on, x: o.x, y: o.y, flip, n: cells.length, segs: path.segs, s, dur: timeOf(path.segs), start: 0, rate: 1, cells }
}

/** Something small, and how much it is wanted. */
interface Small { c: Contraption<any>; w: number }
/** Whether a track would seldom happen to suit a thing: one that turns corners, or that wants a long straight or a good deal of room. */
const particular = ({ c }: Small): boolean => c.on.every((on) => new Set(on).size > 1 || on.length > 5) || shapesOf(c)[0].all.length > 10
/** Somewhere for one of these, before any track is laid: the track then goes to it. Every place there is has its chance. */
function work(rng: Rng, some: Small[], taken: Uint8Array, about: Uint8Array, mouths: Pt[]): Stand | null {
  // An end may be where another begins, but nothing may stand there.
  const full = Uint8Array.from(taken)
  for (const m of mouths) full[at(...m)] = 1
  for (let left = some; left.length; ) {
    const one = rng.weighted(left, (x) => x.w * x.c.on[0].length)
    const { c } = one
    left = left.filter((x) => x !== one)
    // On nobody's head, if there is anywhere like that.
    const fits: Stand[] = []
    const tight: Stand[] = []
    for (const shape of shapesOf(c)) {
      for (let y = shape.y0; y <= shape.y1; y++) {
        for (let x = shape.x0; x <= shape.x1; x++) {
          if (shut(shape.all, x, y, full) || shut(shape.ends, x, y, taken)) continue
          const fit = room(shape, x, y, about)
          if (fit) (fit < 1 ? tight : fits).push({ shape, x, y })
        }
      }
    }
    if (fits.length || tight.length) return rng.pick(fits.length ? fits : tight)
  }
  return null
}

/** Where there is one of each already. */
type Used = Map<string, Pt[]>
const middle = ({ shape: { mid }, x, y }: Stand): Pt => [x + mid[0], y + mid[1]]
/** Cells that there have to be between two of a thing: the other half of the universe, near enough. */
const APART = 4.5
/** How much of its chance a thing keeps when there is one already. */
function again(o: Stand, used: Used): number {
  const others = used.get(o.shape.c.name)
  if (!others) return 1
  const [x, y] = middle(o)
  return others.some((q) => Math.hypot(q[0] - x, q[1] - y) < APART) ? 0 : others.length > 1 ? 0.002 : 0.01
}

/** Stand contraptions along a track, `fixed` being one that is there already. Marks what they take. */
function dress(rng: Rng, cells: TrackCell[], fixed: { at: number; o: Stand } | null, kit: Small[], taken: Uint8Array, about: Uint8Array, used: Used): { items: (Stand | TrackCell)[]; score: number } {
  const items: (Stand | TrackCell)[] = []
  const moves = cells.length ? LETTER[cells[0].in] + cells.map((c) => LETTER[c.out]).join('') : ''
  // The canonical hand faces right: the track is turned round if the first way it goes along is left.
  const mirrored = moves.replace(/[RL]/g, (m) => (m === 'R' ? 'L' : 'R'))
  // It is plain for a cell on either side of a wormhole: nothing stands in front of a window.
  const start = cells[0]?.half ? 2 : 0
  const stop = cells.length - (cells[cells.length - 1]?.half ? 2 : 0)
  let score = 0
  let rest = 0
  for (let i = 0; i < cells.length; ) {
    if (fixed && i === fixed.at) {
      items.push(fixed.o)
      i += fixed.o.shape.own.length
      rest = 0
      continue
    }
    const cell = cells[i]
    const limit = fixed && i < fixed.at ? fixed.at : stop
    const options: (Stand & { w: number })[] = []
    const climb = cell.in === 3 && cell.out === 3
    if (i >= start && i < stop) for (const { c, w } of kit) {
      const all = shapesOf(c)
      for (let k = 0; k < c.on.length; k++) {
        const on = c.on[k]
        if (i + on.length - 1 > limit) continue
        const [right, left] = [moves.startsWith(on, i), mirrored.startsWith(on, i)]
        if (!right && !left) continue
        const shape = all[k * 2 + (right && left ? (rng.bool() ? 0 : 1) : right ? 0 : 1)]
        if (shut(shape.clear, cell.x, cell.y, taken)) continue
        const fit = room(shape, cell.x, cell.y, about)
        if (!fit) continue
        const o: Stand = { shape, x: cell.x, y: cell.y }
        // What goes up or down at a door has the ring of that in front of it: of its face, as likely as not.
        const hid = (i === 0 && !start && on[0] !== on[1]) || (i + on.length - 1 === cells.length && on[on.length - 1] !== on[on.length - 2])
        const w1 = w * fit * Math.max(again(o, used), climb ? 0.02 : 0) * (on.length - 1) * (hid ? 0.03 : 1)
        if (w1) options.push({ ...o, w: w1 })
      }
    }
    // A plain cell now and then, for the eye; never a climb with nothing lifting it if something could.
    const plain = climb ? 0.03 : rest > 0 ? 0.5 : 1.6
    const total = options.reduce((a, o) => a + o.w, 0)
    if (options.length && rng.next() * (total + plain) < total) {
      const { shape, x, y } = rng.weighted(options, (o) => o.w)
      const o: Stand = { shape, x, y }
      claim(o, taken, about)
      items.push(o)
      const { name } = shape.c
      const others = used.get(name)
      const near = !again(o, used)
      if (others) others.push(middle(o))
      else used.set(name, [middle(o)])
      // Better a plain track, or another way round altogether, than two of a thing.
      score += (!others ? 12 : near ? -34 : -26) + shape.own.length
      i += shape.own.length
      rest = 0
    } else {
      if (climb) score -= 5
      items.push(cell)
      i++
      rest++
    }
  }
  return { items, score }
}

/** The largest clear rectangle, by area up to what a picture can use. */
function clearing(taken: Uint8Array): number {
  let best = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let wide = 4
    for (let h = 1; y + h <= H && h <= 4; h++) {
      let w = 0
      while (w < wide && x + w < W && !taken[at(x + w, y + h - 1)]) w++
      wide = w
      if (!w) break
      if (w > 1 && h > 1) best = Math.max(best, w * h)
    }
  }
  return best
}

/** Whether the border goes through the body of a machine; and what that costs a layout, which is more than any one thing in it is worth. */
const cut = ({ shape: { spills }, x, y }: Stand): boolean => spills.some((v, k) => !(k & 1) && !within(x + v, y + spills[k + 1]))
const CUT = 60
/** Whether there is only a scrap of track at an end of a machine: a turn that goes along there for a cell more has a whole cell of it. */
const scrap = ({ shape: { c, on } }: Stand, end: 'in' | 'out'): boolean => (c.scraps === 'both' || c.scraps === end) && !(/[UD]/.test(on) && (end === 'in' ? on[0] === on[1] : on[on.length - 1] === on[on.length - 2]))
const SCRAP = 40

/** One end of a way, before it is laid: the cell, and the heading into it or out of it. */
interface Mouth { cell: Pt; dir: Dir }

/** One way of laying a universe out, or null if it came to nothing. `must`: only with its great work in it. */
function draft(rng: Rng, atlas: Atlas, i: number, j: number, cast: Cast, kit: Small[], must: boolean): Draft | null {
  const doors = atlas.doors(i, j)
  const routes = atlas.routes(i, j)
  const to = atlas.wormhole(i, j)
  const taken = new Uint8Array(W * H)
  const about = new Uint8Array(W * H)
  const door = (side: Dir): Mouth => ({ cell: doorCell(side, doors[side]), dir: doors[side].dir })
  const phase = (side: Dir) => doors[side].phase
  // No track may shut another's ends.
  const mouths: Pt[] = routes.flatMap((r) => [door(r.from).cell, door(r.to).cell])
  const [a, b] = routes
  let hole: Universe['hole'] = null
  let ways: { from: Mouth; to: Mouth; head?: TrackCell; tail?: TrackCell; beat: [number, number]; big?: Stand }[]
  if (to) {
    // The wormhole is a stop on the first track: a ball goes in, and the ball that comes out is another one, by
    // whichever other side of it is handy.
    const d = rng.int(0, 4) as Dir
    const e = ((d + [0, 0, 1, 3][rng.int(0, 4)]) & 3) as Dir
    const hx = rng.int(1, W - 1)
    const hy = rng.int(1, H - 1)
    const into: Mouth = { cell: [hx - DX[d], hy - DY[d]], dir: d }
    const out: Mouth = { cell: [hx + DX[e], hy + DY[e]], dir: e }
    const zone: Pt[] = [[hx, hy], [hx + 1, hy], [hx, hy + 1], [hx - 1, hy], [hx, hy - 1]]
    if (zone.some((z) => mouths.some((m) => m[0] === z[0] && m[1] === z[1]))) return null
    for (const z of zone) taken[at(...z)] = 2
    for (const m of [into, out]) taken[at(...m.cell)] = 0
    hole = { x: hx, y: hy, to }
    mouths.push(into.cell, out.cell)
    ways = [
      { from: door(a.from), to: into, tail: { x: hx, y: hy, in: d, out: d, half: 'in' }, beat: [phase(a.from), 0] },
      { from: out, to: door(a.to), head: { x: hx, y: hy, in: e, out: e, half: 'out' }, beat: [0, phase(a.to)] },
      { from: door(b.from), to: door(b.to), beat: [phase(b.from), phase(b.to)] },
    ]
  } else ways = [a, b].map((r) => ({ from: door(r.from), to: door(r.to), beat: [phase(r.from), phase(r.to)] }))

  // The great work first, on whichever track has room for it. Then one of the crooked ones, which another track would
  // hardly ever happen to be the shape of.
  let score = 0
  const used: Used = new Map()
  let led = false
  let bent = !rng.bool(to ? 0.4 : 0.85)
  for (const w of rng.shuffle(ways)) {
    const o = (!led && work(rng, [{ c: cast.lead, w: 1 }], taken, about, mouths)) || (!bent && (led || !must) && work(rng, kit.filter(particular), taken, about, mouths)) || null
    if (!o) continue
    const { shape, x, y } = o
    for (const q of shape.own) taken[at(x + q.x, y + q.y)] = 1
    claim(o, taken, about)
    mouths.push([x + shape.ends[0], y + shape.ends[1]], [x + shape.ends[2], y + shape.ends[3]])
    w.big = o
    used.set(shape.c.name, [middle(o)])
    if (shape.c === cast.lead) led = true
    else bent = true
    score += shape.c === cast.lead ? 44 : 22 + 2 * shape.on.length
  }
  if (must && !led) return null

  const legs: { from: Mouth; to: Mouth; cells: TrackCell[] }[] = []
  const laid = ways.map(({ from, to, big }) => {
    if (!big) return [legs[legs.push({ from, to, cells: [] }) - 1]]
    const { shape: { own, ends }, x, y } = big
    const pair = [
      { from, to: { cell: [x + ends[0], y + ends[1]] as Pt, dir: own[0].in }, cells: [] },
      { from: { cell: [x + ends[2], y + ends[3]] as Pt, dir: own[own.length - 1].out }, to, cells: [] },
    ]
    legs.push(...pair)
    return pair
  })
  // Any way across at all first, for all of them; then each in its turn is taken up again and sent round by somewhere.
  // There is always the way it had, if it finds no other.
  const rest = (leg: (typeof legs)[number]): Uint8Array => {
    const t = Uint8Array.from(taken)
    for (const m of mouths) if (!(m[0] === leg.from.cell[0] && m[1] === leg.from.cell[1]) && !(m[0] === leg.to.cell[0] && m[1] === leg.to.cell[1])) t[at(...m)] = 1
    return t
  }
  const put = (cells: TrackCell[], v: 0 | 1) => { for (const c of cells) taken[at(c.x, c.y)] = v }
  let through = false
  for (let n = 0; n < 4 && !through; n++) {
    through = true
    for (const leg of rng.shuffle(legs)) {
      for (let q = 0; q < cost.length; q++) cost[q] = 0.7 + 0.6 * rng.next()
      const cells = route(rest(leg), leg.from.cell, leg.from.dir, leg.to.cell, leg.to.dir)
      if (!cells) { through = false; break }
      put((leg.cells = cells), 1)
    }
    if (!through) for (const leg of legs) { put(leg.cells, 0); leg.cells = [] }
  }
  if (!through) return null
  for (const leg of rng.shuffle(legs)) {
    put(leg.cells, 0)
    leg.cells = wander(rng, rest(leg), leg.from.cell, leg.from.dir, leg.to.cell, leg.to.dir) ?? leg.cells
    put(leg.cells, 1)
  }

  let sound = true
  const out: Draft['ways'] = []
  ways.forEach((w, k) => {
    const [one, two] = laid[k]
    const cells = [...(w.head ? [w.head] : []), ...one.cells]
    const fixed = w.big ? { at: cells.length, o: w.big } : null
    if (w.big) cells.push(...ownCells(w.big), ...two.cells)
    if (w.tail) cells.push(w.tail)
    const { items, score: s } = dress(rng, cells, fixed, kit, taken, about, used)
    score += s
    out.push({ items })
    // A way that would have to be hurried or held back to keep the beat is not worth much, however it looks.
    const { strain } = fitTime(items, ...w.beat)
    score -= 90 * Math.max(0, strain - 0.12)
    if (strain > STRAIN) sound = false
  })
  if (out.reduce((n, w) => n + w.items.filter(isStand).length, 0) < 2) sound = false
  for (const { items } of out) items.forEach((o, n) => {
    if (!isStand(o)) return
    if (cut(o)) score -= CUT
    const next = items[n + 1]
    if (next && isStand(next) && scrap(o, 'out') && scrap(next, 'in')) score -= SCRAP
  })
  score += Math.min(12, clearing(taken)) * 1.3
  return { ways: out, taken, score, sound, hole }
}

const isPlaced = (x: Placed | TrackCell): x is Placed => 'c' in x
export const cellTime = (c: TrackCell): number => (c.half ? 0.5 : c.in === c.out ? 1 : Math.PI / 4) / V
const laneOf = (x: Placed | Stand | TrackCell): number => ('dur' in x ? x.dur : 'shape' in x ? x.shape.dur : cellTime(x))

/**
 * The time a track is given. A ball that comes in at one door on its part of the beat has to be in the next on that
 * one's, so the track takes a whole number of beats and the difference; what is over or short is shared out along the
 * plain track and whatever machines do not mind. One that keeps the beat itself is never hurried.
 */
function fitTime(items: (Placed | Stand | TrackCell)[], p0: number, p1: number): { beats: number; dur: number; rate: number; strain: number } {
  let firm = 0
  let slack = 0
  for (const x of items) {
    if (('c' in x && x.c.firm) || ('shape' in x && x.shape.c.firm)) firm += laneOf(x)
    else slack += laneOf(x)
  }
  const left = (n: number) => n * BEAT + p1 - p0 - firm
  const about = Math.max(1, Math.round((firm + slack - (p1 - p0)) / BEAT))
  const strain = (n: number) => (left(n) <= 0 ? Infinity : Math.abs(Math.log(slack / left(n))))
  const beats = [about, about - 1, about + 1].reduce((a, b) => (strain(b) < strain(a) ? b : a))
  return { beats, dur: beats * BEAT + p1 - p0, rate: slack / left(beats), strain: strain(beats) }
}

/** How many ways that will do a universe is laid in before the best is kept. */
const TRIES = 20
/** How far a track may be from its own time, as the logarithm of the ratio. */
const STRAIN = 0.34

/* ------------------------------------------------------------------ what each is given */

/** What is settled about a universe before it is laid out, by looking at those round about. */
export interface Cast {
  pal: Pal
  /** The great work it is known by. */
  lead: Contraption<any>
  /** The mechanisms its neighbours are known by, which it goes easy on. */
  shy: Set<string>
  /** Which quarter of its realm's small things it does without: another one from the last of its kind. */
  without: number
}
const kindOf = (c: Contraption<any>): string => c.kind ?? c.name
const works = new Map<RealmId, Contraption<any>[]>()
const worksOf = (id: RealmId): Contraption<any>[] => {
  let w = works.get(id)
  if (!w) works.set(id, (w = REALMS[id].kit.filter((c) => c.big)))
  return w
}
/** How much alike two grounds are, from 0 to 1. */
const alike = (() => {
  const known = new Map<string, number>()
  const rgb = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))
  return (a: string, b: string): number => {
    const k = a + b
    let v = known.get(k)
    if (v === undefined) {
      const [p, q] = [rgb(a), rgb(b)]
      known.set(k, (v = Math.max(0, 1 - Math.hypot((p[0] - q[0]) * 1.2, (p[1] - q[1]) * 1.6, p[2] - q[2]) / 90)))
    }
    return v
  }
})()

interface Part { x: number; y: number; id: RealmId; pal: number; lead: number }
const casts = new WeakMap<Atlas, { parts: Map<string, Part[]>; whole: Map<string, Cast> }>()
const castsOf = (atlas: Atlas) => {
  let c = casts.get(atlas)
  if (!c) casts.set(atlas, (c = { parts: new Map(), whole: new Map() }))
  return c
}

/** There are four bills a deal can have, laid out so that none touches another with the same one. Home's is the first. */
const BILLS = 4
const billOf = (pi: number, pj: number): number => (2 * pi + pj) & (BILLS - 1)
/**
 * Which of its great works each realm is down for on each bill: its first on the first, as at home, and another on
 * every other. Drawn a good many times over, and that draw kept that has the fewest on one bill with the same mechanism.
 */
const bills = new WeakMap<Atlas, Record<string, number[]>>()
function billed(atlas: Atlas, id: RealmId, bill: number): number {
  let best = bills.get(atlas)
  if (!best) {
    const rng = makeRng(`${atlas.seed}#bills`)
    const ids = Object.keys(REALMS) as RealmId[]
    let least = Infinity
    for (let n = 0; n < 60 && least; n++) {
      const draw: Record<string, number[]> = {}
      const on = new Map<string, number>()
      let clash = 0
      for (const r of ids) {
        const big = worksOf(r)
        const turns = [0, ...rng.shuffle(big.map((_, k) => k).slice(1))]
        draw[r] = Array.from({ length: BILLS }, (_, b) => turns[b % turns.length])
        draw[r].forEach((k, b) => { const same = `${b}:${kindOf(big[k])}`; clash += on.get(same) ?? 0; on.set(same, (on.get(same) ?? 0) + 1) })
      }
      if (clash < least) [least, best] = [clash, draw]
    }
    bills.set(atlas, best!)
  }
  return best![id][bill]
}

/**
 * The parts of a whole deal, given out together: to each its colours and its great work. A realm that has one like it
 * round about takes other colours; its work is the one on the bill, unless somebody near has the same mechanism (there
 * is more than one wheel on the plane, and more than one cannon) or a wormhole has the room. Deals are cast in the turns
 * they were dealt in.
 */
function partsOf(atlas: Atlas, pi: number, pj: number): Part[] {
  const { parts } = castsOf(atlas)
  const k = `${pi},${pj}`
  const known = parts.get(k)
  if (known) return known
  const own: Part[] = Array.from({ length: PW * PH }, (_, p) => {
    const x = pi * PW + (p % PW)
    const y = pj * PH + Math.floor(p / PW)
    return { x, y, id: atlas.realm(x, y), pal: 0, lead: 0 }
  })
  parts.set(k, own)
  const turn = turnOf(pi, pj)
  // Home has the picture's colours, and the first work of every realm.
  if (turn < 0) return own
  const about: Part[] = []
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && turnOf(pi + a, pj + b) < turn) about.push(...partsOf(atlas, pi + a, pj + b))
  const rng = makeRng(`${atlas.seed}#cast:${k}`)
  const bill = billOf(pi, pj)
  const order = rng.shuffle(own)
  for (const o of own) o.lead = o.pal = -1
  // Whoever is near enough for it to matter to, which is a few dozen of the two hundred.
  const everyone = [...about, ...own]
  const minds = new Map(own.map((o) => [o, everyone.flatMap((q) => {
    const [dx, dy] = [Math.abs(q.x - o.x), Math.abs(q.y - o.y)]
    const d = Math.hypot(dx * W, dy * H)
    return q !== o && (q.id === o.id || d < 34) ? [{ q, d, beside: dx + dy === 1 }] : []
  })]))
  for (let sweep = 0; sweep < 6; sweep++) for (const o of order) {
    const { pals } = REALMS[o.id]
    const big = worksOf(o.id)
    // There is hardly the room for the largest of them round a wormhole.
    const tight = !!atlas.wormhole(o.x, o.y)
    const led = big.map((c, n) => rng.next() * 0.5 + (1 - (c.weight ?? 1)) * 0.5 + (n === o.lead ? -0.2 : 0) + (n === billed(atlas, o.id, bill) ? 0 : 4) + (tight && shapesOf(c)[0].all.length > 34 ? 2 : 0))
    const hung = pals.map(() => rng.next() * 0.3)
    // The same work in the same colours is the same picture twice, and that is seen from much further off than either.
    const twin = Array.from({ length: big.length * pals.length }, () => 0)
    for (const { q, d, beside } of minds.get(o)!) {
      if (q.lead < 0) continue
      if (q.id === o.id) {
        led[q.lead] += 2.4 * (45 / d) ** 2
        hung[q.pal] += 1.6 * (45 / d) ** 2
        twin[q.lead * pals.length + q.pal] += 6 * (45 / d) ** 2
      } else {
        const kind = kindOf(worksOf(q.id)[q.lead])
        big.forEach((c, n) => { if (kindOf(c) === kind) led[n] += 26 * (1 - d / 35) ** 2 })
      }
      if (beside) {
        const ground = REALMS[q.id].pals[q.pal].ground
        pals.forEach((p, n) => { hung[n] += 1.1 * alike(p.ground, ground) })
      }
    }
    let least = Infinity
    led.forEach((a, n) => hung.forEach((b, m) => {
      const e = a + b + twin[n * pals.length + m]
      if (e < least) [least, o.lead, o.pal] = [e, n, m]
    }))
  }
  return own
}

export function castOf(atlas: Atlas, i: number, j: number): Cast {
  const { whole } = castsOf(atlas)
  const k = `${i},${j}`
  let c = whole.get(k)
  if (c) return c
  const id = atlas.realm(i, j)
  const { pals } = REALMS[id]
  const big = worksOf(id)
  if (atlas.pin) {
    // All of one realm: every work in turn.
    const lead = big[(((i + j * 2) % big.length) + big.length) % big.length]
    c = { pal: pals[Math.floor(hash(atlas.n, i, j, 9) * pals.length)], lead, shy: new Set([kindOf(lead)]), without: (i + 2 * j) & 3 }
  } else {
    const part = (x: number, y: number) => {
      const [pi, pj] = dealOf(x, y)
      return partsOf(atlas, pi, pj)[(y - pj * PH) * PW + (x - pi * PW)]
    }
    const own = part(i, j)
    const lead = big[own.lead]
    const shy = new Set<string>()
    for (let b = -1; b <= 1; b++) for (let a = -2; a <= 2; a++) {
      const q = part(i + a, j + b)
      shy.add(kindOf(worksOf(q.id)[q.lead]))
    }
    const [pi, pj] = dealOf(i, j)
    c = { pal: pals[own.pal], lead, shy, without: (pi + 2 * pj) & 3 }
  }
  if (whole.size > 6000) whole.clear()
  whole.set(k, c)
  return c
}

/** What sort of track a small thing goes on. */
const sortOf = (c: Contraption<any>): string => {
  const on = new Set(c.on[0])
  return on.size === 1 ? c.on[0][0] : on.has('U') ? (on.has('D') ? 'both' : 'up') : 'down'
}
/** How much of each a universe has, of so many of a sort: one it goes without, or nearly, and one that it has a good deal of. */
const SHARES = [[1], [0.15, 1.6], [0, 1.7, 1], [0, 1.8, 1, 1]]
const hands = new Map<string, Small[]>()
/** A world's small things as its universe of one of the four kinds has them: a different one missing from each sort. */
function dealt(id: RealmId, without: number): Small[] {
  let hand = hands.get(id + without)
  if (hand) return hand
  const small = REALMS[id].kit.filter((c) => !c.big)
  const sorts = new Map<string, Contraption<any>[]>()
  for (const c of small) sorts.set(sortOf(c), [...(sorts.get(sortOf(c)) ?? []), c])
  const order = [...sorts.keys()]
  hand = small.map((c) => {
    const like = sorts.get(sortOf(c))!
    const shares = SHARES[Math.min(like.length, 4) - 1]
    // Not the first of every sort at once: each begins from its own.
    return { c, w: (c.weight ?? 1) * shares[(like.indexOf(c) + without + order.indexOf(sortOf(c))) % shares.length] }
  })
  hands.set(id + without, hand)
  return hand
}

/** A universe's colours, which are known before anything else about it is. */
export const palOf = (atlas: Atlas, i: number, j: number): Pal => castOf(atlas, i, j).pal

/** A way that has been laid, built and timed: its machines go on `stands`, and the plain track between them on `runs`. */
export function trackOf(rng: Rng, way: (Stand | TrackCell)[], [from, to]: [End, End], stands: Universe['stands'], runs: Run[]): Track {
  const items = way.map((x) => (isStand(x) ? build(rng, x) : x))
  // A wormhole is taken on the beat, whichever side of it you are.
  const p0 = from?.door.phase ?? 0
  const p1 = to?.door.phase ?? 0
  const { beats, dur, rate } = fitTime(items, p0, p1)
  let t = 0
  let run: Run | null = null
  const on: Placed[] = []
  const laid = items.map((x, n): Item => {
    const lane = laneOf(x)
    if (isPlaced(x)) {
      x.rate = x.c.firm ? 1 : rate
      x.start = t
      const next = items[n + 1]
      if (next && isPlaced(next)) {
        x.next = true
        next.prev = x
      }
      on.push(x)
      if (run) run.tail = 'stand'
      run = null
      const item = { start: t, dur: lane / x.rate, lane, placed: x }
      t += item.dur
      return item
    }
    if (!run) runs.push((run = { cells: [], head: n ? 'stand' : from ? 'door' : 'hole', tail: to ? 'door' : 'hole' }))
    run.cells.push(x)
    const item = { start: t, dur: lane / rate, lane, cell: x }
    t += item.dur
    return item
  })
  // Which way it rolls, and how far round it has got by the start of each.
  let hand = 0
  for (const x of laid) {
    const c = x.cell
    hand = x.placed ? x.placed.flip : c!.out === 0 || c!.in === 0 ? 1 : c!.out === 2 || c!.in === 2 ? -1 : hand || 1
    if (x.placed) x.rolled = rolling(x.placed, x.dur)
    x.turn = hand / BALL
  }
  const far = (x: Item) => rolledAt(x, x.dur)
  // It comes out at so many whole turns, where the next universe starts from. On a rail it only ever rolls as far as it
  // goes, so what there is to make up is made up in the contraptions, if there are any.
  const round = laid.reduce((sum, x) => sum + far(x) * x.turn!, 0)
  const some = on.length > 0
  const over = laid.filter((x) => !!x.placed === some)
  const more = (Math.round(round / TAU) * TAU - round) / over.reduce((sum, x) => sum + far(x), 0)
  for (const x of over) x.turn! += more
  let roll = 0
  for (const x of laid) {
    x.roll = roll
    roll += far(x) * x.turn!
  }
  const cells = way.flatMap((x) => (isStand(x) ? ownCells(x) : [x]))
  const track = { from, to, cells, items: laid, phase: p0, dur, rate, beats }
  for (const p of on) stands.push({ placed: p, track })
  return track
}

/** The universe at a place. `lay` is which of the ways it could be laid out is the one, if that is known: to find out is most of the work. */
function layUniverse(atlas: Atlas, i: number, j: number, lay?: number, repaired?: Draft): Universe {
  const realm = REALMS[atlas.realm(i, j)]
  const seed = `${atlas.seed}#${i},${j}`
  const rng = makeRng(seed)
  const cast = castOf(atlas, i, j)
  const { pal } = cast
  const name = `${rng.pick(realm.names[0])} ${rng.pick(realm.names[1])}`

  // The small things, less what the last universe of the kind was full of and what this one and its neighbours are known by.
  const kit = dealt(realm.id, cast.without).map((s): Small => (cast.shy.has(kindOf(s.c)) ? { ...s, w: s.w * 0.1 } : s))
  let best: Draft | null = repaired ?? null
  let which = repaired ? -1 : lay ?? 0
  // A good many with its great work in them; and if there is no room for that anywhere, then whatever will do.
  let good = 0
  for (let n = which; !repaired && n < TRIES * 40; n++) {
    const must = n < TRIES * 8
    if (good >= TRIES || (good && !must && n > TRIES * 9)) break
    const d = draft(rng.fork(`lay:${n}`), atlas, i, j, cast, kit, must)
    if (!d) continue
    if (d.sound) good++
    if (!best || (d.sound === best.sound ? d.score > best.score : d.sound)) {
      best = d
      which = n
    }
    if (lay !== undefined) break
  }
  if (!best) throw new Error(`multiverse: no way across ${i},${j}`)

  const doors = atlas.doors(i, j)
  const routes = atlas.routes(i, j)
  const end = (side: Dir): End => ({ side, door: doors[side] })
  const ends: [End, End][] = best.hole
    ? [[end(routes[0].from), null], [null, end(routes[0].to)], [end(routes[1].from), end(routes[1].to)]]
    : routes.map((r) => [end(r.from), end(r.to)])

  const stands: Universe['stands'] = []
  const runs: Run[] = []
  const making = rng.fork('make')
  const tracks = best.ways.map((way, k) => trackOf(making, way.items, ends[k], stands, runs))
  const free = Array.from(best.taken, (v) => !v)
  const crossed: Universe['crossed'] = [!over(atlas, i, j, true), !over(atlas, i, j, false), over(atlas, i - 1, j, true), over(atlas, i, j - 1, false)]
  return { i, j, realm, pal, name, tracks, stands, runs, free, hole: best.hole, crossed, seed, lay: which }
}

/* ------------------------------------------------------------------ where the balls are */

export interface Spot extends LanePoint {
  /** The contraption it is in, if it is in one. */
  placed: Placed | null
}

/** A ball `age` clock seconds along a track, in the universe's cells. */
function itemAt(track: Track, want: number): Item {
  const { items } = track
  let lo = 0
  let hi = items.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (items[mid].start <= want) lo = mid
    else hi = mid - 1
  }
  return items[lo]
}
/** How far it has rolled in a contraption, in cells, at every fiftieth of a second or so: no way at all while it is held still, and no faster than along a rail when it is thrown. */
function rolling(p: Placed, dur: number): number[] {
  const n = Math.max(1, Math.ceil(dur * 50))
  const at = (i: number) => laneAt({ segs: p.segs, fire: 0 }, (i / n) * dur * p.rate)
  const out = [0]
  let was = at(0)
  for (let i = 1; i <= n; i++) {
    const is = at(i)
    out.push(out[i - 1] + Math.min(Math.hypot(is.x - was.x, is.y - was.y), (V * dur) / n))
    was = is
  }
  return out
}
/** How far it has rolled `t` seconds after it got to a thing. Off either end of it, it rolls on. */
function rolledAt({ dur, rolled }: Item, t: number): number {
  if (!rolled) return t * V
  const n = rolled.length - 1
  const f = Math.max(0, Math.min(1, t / dur)) * n
  const i = Math.min(n - 1, Math.floor(f))
  return rolled[i] + (rolled[i + 1] - rolled[i]) * (f - i) + (t - (f / n) * dur) * V
}
/** How far round a ball has rolled, in radians. */
export function rollAt(track: Track, age: number): number {
  const item = itemAt(track, age)
  return item.roll! + rolledAt(item, age - item.start) * item.turn!
}
/** The same, for one that is past an end of its track: it is on the next one by then, or not off the last one yet, and goes round as it does there. */
export function rollPast(u: Universe, track: Track, age: number, known: (i: number, j: number) => Universe | undefined): number {
  const [end, on] = age < 0 ? [track.from, 'to' as const] : [track.to, 'from' as const]
  const there = end && known(u.i + DX[end.side], u.j + DY[end.side])
  const other = there?.tracks.find((t) => t[on]?.side === back(end!.side))
  return other ? rollAt(other, age < 0 ? other.dur + age : age - track.dur) : rollAt(track, age)
}
export function trackAt(track: Track, age: number): Spot {
  const want = Math.max(0, Math.min(track.dur, age))
  const item = itemAt(track, want)
  if (item.placed) {
    const p = item.placed
    const l = laneAt({ segs: p.segs, fire: 0 }, (want - item.start) * p.rate)
    return { ...l, x: p.x + p.flip * l.x, y: p.y + l.y, angle: p.flip < 0 ? Math.PI - l.angle : l.angle, placed: p }
  }
  const c = item.cell
  const f = Math.min(1, Math.max(0, (want - item.start) / item.dur))
  const still = { scale: 1, stretch: 1, hidden: false, seg: 0, s: f, raw: f, placed: null }
  if (c.in === c.out) {
    const s = c.half === 'in' ? f / 2 - 0.5 : c.half === 'out' ? f / 2 : f - 0.5
    return { ...still, x: c.x + DX[c.in] * s, y: c.y + DY[c.in] * s, angle: Math.atan2(DY[c.in], DX[c.in]) }
  }
  const [x, y, angle] = bend(c, f)
  return { ...still, x, y, angle }
}

/** Every ball on a track at a time: how long each has been on it, the newest first. `more` is how long before and after. */
export function* ballsOn(track: Track, t: number, more = 0): Generator<{ age: number; n: number }> {
  let n = Math.floor((t + more - track.phase) / BEAT)
  for (let age = t - track.phase - n * BEAT; age < track.dur + more; age += BEAT) yield { age, n: n-- }
}

/** Where a contraption is in its beat: its lane seconds since a ball came in, and between balls. */
export function beatOf(track: Track, placed: Placed, t: number): { tau: number; T: number } {
  const T = BEAT * placed.rate
  const tau = (t - track.phase - placed.start) * placed.rate
  return { tau: ((tau % T) + T) % T, T }
}

/* ------------------------------------------------------------------ riding one */

/** One ball, for good: the track it is on, and which of the balls on it. */
export interface Rider {
  i: number
  j: number
  track: number
  n: number
}

export const boarded = (u: Universe, r: Rider): number => u.tracks[r.track].phase + r.n * BEAT

/** The track after this one: through the door into the next universe, or through the wormhole into a far one. */
export function next(make: (i: number, j: number) => Universe, r: Rider): Rider {
  const u = make(r.i, r.j)
  const track = u.tracks[r.track]
  const n = r.n + track.beats
  if (!track.to) {
    const [i, j] = u.hole!.to
    return { i, j, track: make(i, j).tracks.findIndex((t) => !t.from), n }
  }
  const { side } = track.to
  const i = r.i + DX[side]
  const j = r.j + DY[side]
  return { i, j, track: make(i, j).tracks.findIndex((t) => t.from?.side === back(side)), n }
}


const openingPlans = new WeakMap<Atlas, { i: number; j: number }>()

/** Whether this universe has a ball that the opening can follow. The same lengths and limits as the opening uses. */
function hasOpening(atlas: Atlas, u: Universe, make: (i: number, j: number) => Universe): boolean {
  for (let k = 0; k < u.tracks.length; k++) {
    const track = u.tracks[k]
    let from = 0
    for (let m = 0; m < track.items.length; m++) {
      const item = track.items[m]
      const c = item.cell
      if (!c || c.in || c.out) continue
      const before = track.items[m - 1]?.cell
      const on = track.items[m + 1]?.cell
      if (!before || before.in || before.out) from = c.x - (c.half === 'out' ? 0 : 0.5)
      if (on && !on.in && !on.out) continue
      const to = c.x + (c.half === 'in' ? 0 : 0.5)
      const up = TAU * BALL * track.rate + 0.1
      if (to - from < up + 0.5 || c.y === H - 1) continue
      const x = Math.max(from + up, to - 1.2)
      let age = item.start + item.dur
      while (trackAt(track, age).x > x) age -= 1 / 960
      let rider: Rider = { i: u.i, j: u.j, track: k, n: 20 }
      const until = boarded(u, rider) + age + 9
      let stays = true
      for (;;) {
        const here = make(rider.i, rider.j)
        const t = here.tracks[rider.track]
        if (boarded(here, rider) + t.dur > until) break
        if (!t.to) { stays = false; break }
        rider = next(make, rider)
      }
      if (stays && !atlas.circuit(u.i, u.j, track.from?.side ?? null, SHORT - 1)) return true
    }
  }
  return false
}

/** A Bauhaus world near home with a way through it that does not come round soon, preferably without a wormhole. */
function openingPlace(atlas: Atlas): { i: number; j: number } {
  const known = openingPlans.get(atlas)
  if (known) return known
  let other: { i: number; j: number } | null = null
  for (let r = 0; r < 4; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
    if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue
    for (let n = 0; n < PW * PH; n++) {
      const i = a * PW + n % PW, j = b * PH + Math.floor(n / PW)
      if (atlas.realm(i, j) !== 'bauhaus') continue
      const hole = atlas.wormhole(i, j)
      if (atlas.routes(i, j).some((route, k) => (!hole || k === 1) && !atlas.circuit(i, j, route.from, SHORT - 1))) {
        const place = { i, j }
        if (!hole) {
          openingPlans.set(atlas, place)
          return place
        }
        other ??= place
      }
    }
  }
  const place = other ?? { i: 4, j: 1 }
  openingPlans.set(atlas, place)
  return place
}

const openingRepairs = new WeakMap<Atlas, number | null>()

/** The universe at a place, with one room for the opening if the plane as first made has none. */
export function makeUniverse(atlas: Atlas, i: number, j: number, lay?: number): Universe {
  if (atlas.pin || atlas.realm(i, j) !== 'bauhaus') return layUniverse(atlas, i, j, lay)
  const place = openingPlace(atlas)
  if (i !== place.i || j !== place.j) return layUniverse(atlas, i, j, lay)
  if (!openingRepairs.has(atlas)) {
    const made = new Map<string, Universe>()
    const make = (x: number, y: number): Universe => {
      const k = x + ',' + y
      let u = made.get(k)
      if (!u) made.set(k, (u = layUniverse(atlas, x, y)))
      return u
    }
    let found = hasOpening(atlas, make(i, j), make)
    for (let r = 0; r < 4 && !found; r++) for (let b = -r; b <= r && !found; b++) for (let a = -r; a <= r && !found; a++) {
      if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue
      for (let n = 0; n < PW * PH && !found; n++) {
        const x = a * PW + n % PW, y = b * PH + Math.floor(n / PW)
        if ((x === i && y === j) || atlas.realm(x, y) !== 'bauhaus') continue
        if (hasOpening(atlas, make(x, y), make)) found = true
      }
    }
    let repair: number | null = null
    if (!found) {
      let index = 0
      for (const d of openingDrafts(atlas, i, j)) {
        const u = layUniverse(atlas, i, j, undefined, d)
        made.set(i + ',' + j, u)
        if (hasOpening(atlas, u, (x, y) => x === i && y === j ? u : make(x, y))) {
          repair = index
          break
        }
        index++
      }
    }
    openingRepairs.set(atlas, repair)
    if (repair === null) {
      const original = make(i, j)
      if (lay === undefined || lay === original.lay) return original
    }
  }
  const repair = openingRepairs.get(atlas)
  if (repair === null || repair === undefined) return layUniverse(atlas, i, j, lay)
  let index = 0
  for (const d of openingDrafts(atlas, i, j)) {
    if (index++ === repair) return layUniverse(atlas, i, j, lay, d)
  }
  throw new Error('multiverse: nowhere for the name')
}

/** Plain ways across one Bauhaus world, one of them with a level stretch for the opening. */
function* openingDrafts(atlas: Atlas, i: number, j: number): Generator<Draft> {
  const doors = atlas.doors(i, j)
  const routes = atlas.routes(i, j)
  const to = atlas.wormhole(i, j)
  const door = (side: Dir): Mouth => ({ cell: doorCell(side, doors[side]), dir: doors[side].dir })
  type Way = { from: Mouth; to: Mouth; head?: TrackCell; tail?: TrackCell }
  for (let attempt = 0; attempt < (to ? 4 : 1); attempt++) {
    const base = new Uint8Array(W * H)
    let ways: Way[]
    let hole: Universe['hole'] = null
    if (to) {
      const [hx, hy] = [[4, 3], [2, 3], [6, 3], [4, 1]][attempt]
      const initial = routes.flatMap((r) => [door(r.from).cell, door(r.to).cell])
      const zone: Pt[] = [[hx, hy], [hx + 1, hy], [hx, hy + 1], [hx - 1, hy], [hx, hy - 1]]
      if (zone.some((z) => initial.some((m) => m[0] === z[0] && m[1] === z[1]))) continue
      for (const z of zone) base[at(...z)] = 2
      base[at(hx - 1, hy)] = 0
      base[at(hx + 1, hy)] = 0
      hole = { x: hx, y: hy, to }
      ways = [
        { from: door(routes[0].from), to: { cell: [hx - 1, hy], dir: 0 }, tail: { x: hx, y: hy, in: 0, out: 0, half: 'in' } },
        { from: { cell: [hx + 1, hy], dir: 0 }, to: door(routes[0].to), head: { x: hx, y: hy, in: 0, out: 0, half: 'out' } },
        { from: door(routes[1].from), to: door(routes[1].to) },
      ]
    } else ways = routes.map((r) => ({ from: door(r.from), to: door(r.to) }))
    const mouths = ways.flatMap((w) => [w.from.cell, w.to.cell])
    for (let which = ways.length - 1; which >= 0; which--) {
      if (to && which !== 2) continue
      const chosen = ways[which]
      const side = ([0, 1, 2, 3] as Dir[]).find((d) => doors[d].dir === back(d) && doorCell(d, doors[d])[0] === chosen.from.cell[0] && doorCell(d, doors[d])[1] === chosen.from.cell[1])
      if (side === undefined || atlas.circuit(i, j, side, SHORT - 1)) continue
      for (const len of [4, 3]) for (const y of [2, 1, 3, 4, 5, 0]) for (const x of [2, 1, 3, 4, 0, 5]) {
        if (x + len > W) continue
        const taken = Uint8Array.from(base)
        const segment: TrackCell[] = Array.from({ length: len }, (_, n) => ({ x: x + n, y, in: 0, out: 0 }))
        if (segment.some((c) => taken[at(c.x, c.y)])) continue
        if (segment.some((c,n) => ways.some((way,k) => way.from.cell[0] === c.x && way.from.cell[1] === c.y && (k !== which || n !== 0 || way.from.dir !== 0) || way.to.cell[0] === c.x && way.to.cell[1] === c.y && (k !== which || n !== len - 1 || way.to.dir !== 0)))) continue
        for (const c of segment) taken[at(c.x, c.y)] = 1
        const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1]
        const go = (a: Mouth, b: Mouth): TrackCell[] | null => {
          const t = Uint8Array.from(taken)
          for (const m of mouths) if (!same(m, a.cell) && !same(m, b.cell)) t[at(...m)] = 1
          cost.fill(1)
          const cs = route(t, a.cell, a.dir, b.cell, b.dir)
          if (cs) for (const c of cs) taken[at(c.x, c.y)] = 1
          return cs
        }
        const w = ways[which]
        const first = segment[0], last = segment[len - 1]
        taken[at(first.x, first.y)] = 0
        const before = go(w.from, { cell: [first.x, first.y], dir: 0 })
        if (!before) continue
        // The way into the straight may turn at its first cell; the cells after that are still level.
        segment[0].in = before[before.length - 1].in
        let after: TrackCell[]
        if (same([last.x, last.y], w.to.cell)) {
          if (w.to.dir === 2) continue
          after = []
        } else {
          const nx: Pt = [last.x + 1, last.y]
          if (!within(...nx) || taken[at(...nx)]) continue
          const rest = go({ cell: nx, dir: 0 }, w.to)
          if (!rest) continue
          after = rest
        }
        const result: { items: (Stand | TrackCell)[] }[] = []
        let ok = true
        for (let k = 0; k < ways.length; k++) {
          const way = ways[k]
          const cells = k === which ? [...before.slice(0, -1), ...segment, ...after] : go(way.from, way.to)
          if (!cells) { ok = false; break }
          result.push({ items: [...(way.head ? [way.head] : []), ...cells, ...(way.tail ? [way.tail] : [])] })
        }
        if (ok) {
          const rng = makeRng(atlas.seed + '#' + i + ',' + j + '#opening')
          const cast = castOf(atlas, i, j)
          const kit = dealt('bauhaus', cast.without)
          const about = new Uint8Array(W * H)
          const used: Used = new Map()
          const reserved = { first: before.length - 1, last: before.length - 1 + len }
          const decorated = result.map((way, k) => {
            const cells = way.items as TrackCell[]
            const rngHere = rng.fork(String(k))
            if (k !== which) return { items: dress(rngHere, cells, null, kit, taken, about, used).items }
            return { items: [
              ...dress(rngHere, cells.slice(0, reserved.first), null, kit, taken, about, used).items,
              ...cells.slice(reserved.first, reserved.last),
              ...dress(rngHere, cells.slice(reserved.last), null, kit, taken, about, used).items,
            ] }
          })
          // Keep the plain version available if dressing changes the timing too much.
          yield { ways: decorated, taken: Uint8Array.from(taken), score: 0, sound: true, hole }
          yield { ways: result, taken, score: 0, sound: true, hole }
        }
      }
    }
  }
}
