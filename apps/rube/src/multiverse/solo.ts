import { makeRng } from '../../../../src/core/rng'
import { BEAT, DX, DY, EVERY, H, W, type Dir, type RealmId } from './atlas'
import { BALL, ctxOf, live, makeCanvas, type Contraption, type G, type Pt } from './kit'
import { ballsOn, beatOf, cellTime, rollAt, shapesOf, trackAt, trackOf, type Stand, type TrackCell, type Universe } from './plan'
import { REALMS } from './realms'

/**
 * One contraption by itself: a universe with nothing else in it. It stands in the middle, on the ground of its own
 * world, and plain track brings the balls to it from the left and takes them away to the right.
 *
 * It is made, timed and drawn by what makes, times and draws every other universe, so it does alone what it does on the
 * plane. The Playground's sheet is of these (`../playground/sheet.ts`), and the check goes through them all.
 */
export interface Solo {
  realm: RealmId
  c: Contraption<any>
  u: Universe
  /** What it takes up, in cells of the panel. */
  x0: number
  y0: number
  x1: number
  y1: number
  /** Seconds of one ball coming up, going through and going off, after which another is where it was; and when, by the track's clock, that begins. */
  loop: number
  from: number
}

/** A part of the plane about it, in cells, and how many pixels there are to one. */
export interface Box {
  k: number
  x0: number
  y0: number
  x1: number
  y1: number
}

/** A contraption is known by its world and its name: two worlds may each have one of the same name. */
export interface Which {
  realm: RealmId
  name: string
}

/** Every one there is, a world at a time, in the order that the worlds hang in. */
export const EACH: Which[] = EVERY.flatMap((realm) => REALMS[realm].kit.map(({ name }) => ({ realm, name })))

/** Its name in an address, where there is no room for an accent or an apostrophe. */
export const slugOf = (name: string): string =>
  name.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** The colours a world is in, which are the same for all of its contraptions. */
export const coloursOf = (realm: RealmId, seed: string) => makeRng(`${seed}#${realm}`).pick(REALMS[realm].pals)

/** Cells the track runs on past the sides of the panel, and clear round what is looked at. */
const ON = 7
const CLEAR = 0.8
/** Seconds there are at the least before and after a ball is in it, together. */
const LEAD = 1.2
/** The most pixels to a cell that a ground is painted at: past that it is only drawn larger. */
const FINEST = 400

/** `way` is the turn of track it is on, one of its `on`: the seed's pick of them, unless it is said. */
export function solo({ realm, name }: Which, seed: string, way?: string): Solo {
  const c = REALMS[realm].kit.find((x) => x.name === name)!
  const id = `${seed}#${realm}#${name}`
  const rng = makeRng(id)
  const on = way ?? rng.pick(c.on)
  const shape = shapesOf(c).find((s) => s.on === on && s.flip === 1)!
  // All it takes up, about its first cell, and that in the middle of the panel.
  const all = [shape.all, shape.over, shape.tips, shape.spills].flat()
  const [xs, ys] = [all.filter((_, i) => !(i & 1)), all.filter((_, i) => i & 1)]
  const [l, t, r, b] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1]
  const [x, y] = [Math.round((W - l - r) / 2), Math.round((H - t - b) / 2)]

  /** Plain track from a cell to a side of the panel and on past it. */
  const off = (from: number, row: number, d: 0 | 2): TrackCell[] => {
    const cells: TrackCell[] = []
    for (let q = from; q >= -ON && q < W + ON; q += DX[d]) cells.push({ x: q, y: row, in: d, out: d })
    return cells
  }
  // One that goes up or down is still come to along the level, and left along it: the track turns in the cell beside it.
  const [first, last] = [shape.own[0], shape.own[shape.own.length - 1]]
  const head = off(x + first.x - DX[first.in], y + first.y - DY[first.in], 2).reverse()
  for (const q of head) q.in = q.out = 0
  head[head.length - 1].out = first.in
  const tail = off(x + last.x + DX[last.out], y + last.y + DY[last.out], last.out === 2 ? 2 : 0)
  tail[0].in = last.out

  const stand: Stand = { shape, x, y }
  const end = tail[tail.length - 1]
  const door = (q: TrackCell, side: Dir, dir: Dir, phase: number) => ({ side, door: { at: q.y, dir, phase } })
  // The far door is on whatever part of the beat a ball comes to it, so that nothing is hurried or held back.
  const whole = [...head, ...tail].reduce((sum, q) => sum + cellTime(q), 0) + shape.dur
  const stands: Universe['stands'] = []
  const runs: Universe['runs'] = []
  const track = trackOf(rng.fork('make'), [...head, stand, ...tail], [door(head[0], 2, 0, 0), door(end, end.out, end.out, whole % BEAT)], stands, runs)
  const free = Array.from({ length: W * H }, () => true)
  const cells = shape.all.flatMap((v, i): Pt[] => (i & 1 ? [] : [[x + v, y + shape.all[i + 1]]]))
  for (const [px, py] of [...cells, ...track.cells.map((q): Pt => [q.x, q.y])]) if (px >= 0 && px < W) free[py * W + px] = false
  const u: Universe = {
    i: 0, j: 0, realm: REALMS[realm], pal: coloursOf(realm, seed), name, tracks: [track], stands, runs, free,
    hole: null, crossed: [false, false, false, false], seed: id, lay: 0,
  }

  // An even number of beats, for there is many a thing that is done by every other ball.
  const { placed } = stands[0]
  const inside = placed.dur / placed.rate
  const loop = 2 * BEAT * Math.ceil((inside + LEAD) / (2 * BEAT))
  return { realm, c, u, x0: x + l, y0: y + t, x1: x + r, y1: y + b, loop, from: placed.start + (inside - loop) / 2 }
}

/**
 * What there is of it in a picture `w` by `h`, with the contraption in the middle of the first `clear` pixels across. It
 * is all in, and there are at least `least` cells to the shorter side, for a small one is not to be looked at through a glass.
 */
export function boxOf({ x0, y0, x1, y1 }: Solo, w: number, h: number, least: number, clear = w): Box {
  const k = Math.min(clear / (x1 - x0 + 2 * CLEAR), h / (y1 - y0 + 2 * CLEAR), Math.min(clear, h) / least)
  const x = (x0 + x1) / 2 - clear / 2 / k
  const y = (y0 + y1) / 2 - h / 2 / k
  return { k, x0: x, y0: y, x1: x + w / k, y1: y + h / k }
}

/**
 * The worlds whose ground is a pattern, on the scale of what stands on it: past the panel it goes on as its own
 * reflection. The rest have a view, or one picture, and that is drawn as large as it takes to be behind everything.
 */
const PATTERNS = new Set<RealmId>(['cave', 'nile', 'attic', 'codex', 'vinci', 'arcade', 'stijl', 'haring', 'op', 'klimt', 'jazari', 'vitrail', 'stitch', 'willow', 'blueprint'])

/**
 * Where a view goes to fill a box: never smaller than life, and no further from its own place than it has to be. The edge
 * of it is out of the picture, for there may be a line round it.
 */
function behind({ x0, y0, x1, y1 }: Box): { x: number; y: number; s: number } {
  const edge = 0.15
  const s = Math.max(1, (x1 - x0) / (W - 2 * edge), (y1 - y0) / (H - 2 * edge))
  const at = (from: number, to: number, long: number) => Math.min(from - edge * s, Math.max(to + edge * s - long * s, (long * (1 - s)) / 2))
  return { x: at(x0, x1, W), y: at(y0, y1, H), s }
}

/** Its ground, with the plain track on it: painted once, and best not on the main thread (`bake.worker.ts`). */
export function groundOf({ realm: id, u }: Solo, box: Box): OffscreenCanvas | HTMLCanvasElement {
  const { x0, y0, x1, y1, k } = box
  const { realm, pal, runs } = u
  const rng = makeRng(`${u.seed}#ground`)
  const view = PATTERNS.has(id) ? { x: 0, y: 0, s: 1 } : behind(box)
  const per = Math.min(k * view.s, FINEST)
  const panel = makeCanvas(W * per, H * per)
  const f = ctxOf(panel)
  f.scale(panel.width / W, panel.height / H)
  f.lineCap = f.lineJoin = 'round'
  // The places on it that have something in front of them, however large it is.
  const taken = new Set<number>()
  const under = (v: number, from: number) => (v - from) / view.s
  const busy = [...u.tracks[0].cells.map((q): Pt => [q.x, q.y]), ...u.free.flatMap((free, i): Pt[] => (free ? [] : [[i % W, Math.floor(i / W)]]))]
  for (const [x, y] of busy) {
    for (let j = Math.floor(under(y, view.y)); j < under(y + 1, view.y); j++) for (let i = Math.floor(under(x, view.x)); i < under(x + 1, view.x); i++) taken.add(j * 100 + i)
  }
  realm.ground(f, pal, rng.fork('ground'), { free: (x, y) => !taken.has(y * 100 + x), runs, scale: per })

  const canvas = makeCanvas(Math.round((x1 - x0) * k), Math.round((y1 - y0) * k))
  const g = ctxOf(canvas)
  g.scale(canvas.width / (x1 - x0), canvas.height / (y1 - y0))
  g.translate(-x0, -y0)
  g.lineCap = g.lineJoin = 'round'
  g.imageSmoothingQuality = 'high'
  const [w, h] = [W * view.s, H * view.s]
  for (let j = Math.floor((y0 - view.y) / h + 1e-6); view.y + j * h < y1 - 1e-6; j++) {
    for (let i = Math.floor((x0 - view.x) / w + 1e-6); view.x + i * w < x1 - 1e-6; i++) {
      g.save()
      g.translate(view.x + (i + 0.5) * w, view.y + (j + 0.5) * h)
      g.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1)
      // A hair over its edges, or they would show.
      g.drawImage(panel as CanvasImageSource, -w / 2 - 0.5 / k, -h / 2 - 0.5 / k, w + 1 / k, h + 1 / k)
      g.restore()
    }
  }
  g.translate(0.5, 0.5)
  runs.forEach((run, i) => {
    g.save()
    realm.track(g, pal, run, rng.fork(`run:${i}`))
    g.restore()
  })
  return canvas
}

/** All of it that moves, at a time, to go over its ground in the same box. It is drawn in cells. */
export function drawSolo(g: G, { u, from }: Solo, box: Box, time: number): void {
  const { realm, pal, tracks: [track], stands: [{ placed: p }] } = u
  const t = from + time
  g.lineCap = g.lineJoin = 'round'
  if (realm.weather) {
    const { x, y, s } = behind(box)
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    realm.weather(g, pal, t, makeRng(`${u.seed}#weather`))
    g.restore()
  }
  g.save()
  g.translate(0.5, 0.5)
  const { tau, T } = beatOf(track, p, t)
  const l = live(g, pal, p.segs, p.dur, T, tau, p.n, p.flip, t)
  const placed = (draw: () => void) => {
    g.save()
    g.translate(p.x, p.y)
    draw()
    g.restore()
  }
  placed(() => p.c.draw(l, p.s))
  for (const { age } of ballsOn(track, t)) {
    const { x, y, angle, scale, hidden } = trackAt(track, age)
    if (!hidden && scale > 0.03) realm.ball(g, { x, y, r: BALL * scale, spin: rollAt(track, age), stretch: 1, angle }, pal)
  }
  if (p.c.over) placed(() => p.c.over!(l, p.s))
  g.restore()
}
