import { clamp, lerp } from '../../../../src/core/ease'
import { makeRng, type Rng } from '../../../../src/core/rng'
import { BEAT, DX, DY, H, W, type Atlas, type Dir } from './atlas'
import { SIZES, bake, hung, lay, type Print } from './bake'
import { hand, type Done } from './bake.worker'
import { BALL, TAU, V, ctxOf, disc, live, makeCanvas, oval, paint, ramp01, smooth, type BallLook, type G, type Live, type Pal, type Realm } from './kit'
import { HOLE, ballsOn, beatOf, castOf, makeUniverse, palOf, rollAt, rollPast, trackAt, type Placed, type Rider, type Universe } from './plan'

/**
 * The stage: whatever part of the plane the camera is over, drawn from the clock.
 *
 * A universe is a painted ground (`bake.ts`, off the main thread) with its machines, its half of each of its doors
 * and its balls drawn live on top. Each is clipped to its own panel, so a door on a border is drawn twice, once in
 * each hand, and the border cuts it down the middle: nobody has to know what the other half looks like.
 *
 * Near by, all of it is drawn on every frame. From further off, where there are dozens on the screen, each has a plate:
 * a small picture of it with its machines as they were a moment ago. The plates are painted again in turn, as many on
 * a frame as there is time for, and the balls go over them on every frame. So nothing ever stands still, at any
 * distance; on a slow computer the machines only go in smaller steps the more of them there are.
 *
 * A wormhole is a window. What is in it is the same drawing again, of the far universe, with the camera over that
 * one's own wormhole: a ball that goes in is seen coming out, small, at the other end. A dive is the camera pushing
 * in on the window until it fills the screen while the view inside it grows to full size; then the two are the same
 * picture and the camera changes places.
 */

export interface Camera {
  /** The middle of the view, in cells of the plane. */
  x: number
  y: number
  /** CSS pixels a cell. */
  k: number
}

/** A dive through a wormhole: which, and how far through it is from 0 to 1. */
export interface Dive {
  i: number
  j: number
  f: number
  /** How many times larger the window is by the end of it than at the start. */
  grow: number
}

/** What an opening has of the stage while it is on. */
export interface Act {
  /** How much there is of the ring round the ball being ridden. */
  ring: number
  /** What is put on that ball over its own look. `k` is pixels to a cell. */
  dress(g: G, look: BallLook, k: number): void
}

/** The view through a wormhole at rest, against the view round it. */
const REST = 0.3
/** How far through a dive, from 0 to 1, the window at its far end begins to show what is through it. */
const COMES = 0.45
/** Pixels a cell from which a universe is drawn straight onto the screen on every frame. */
const CLOSE = 64
/** Pixels a cell under which a ball is a small picture of itself. */
const SMALL = 40
/** Cells across the shorter side of the screen: a little more than on a ride, and enough of them to lose a ball in. */
const [RIDE, WALL] = [9, 26]
/** Seconds for which a ball is still seen on this side of a door it has gone through. */
const ACROSS = 0.16
/** Memory for grounds, in pixels. */
const BUDGET = 56e6
/**
 * Seconds between frames that come easily, and how long a plate may go unpainted before slower ones are put up with
 * for its sake; how slow; and how many milliseconds into a frame the last of the plates may be begun.
 */
const EASY = 0.0205
const STALE = 0.25
const SLOW = 0.055
const BURST = 34
/** And from what the picture is made softer, if it goes on. */
const HARD = 0.042
/** Times a second a plate is ever worth painting: past that the eye has no use for it, and the battery has. */
const OFTEN = 32
/** New plates begun on one frame. Any more of them wait for the next, and are drawn straight onto the screen till then. */
const FRESH = 4

type Canvas = OffscreenCanvas | HTMLCanvasElement
interface Ground {
  picture: CanvasImageSource & { width: number; height: number; close?(): void }
  scale: number
  born: number
  used: number
}
interface Sheet { c: Canvas; g: G }
/** A universe as it was a moment ago. */
interface Plate {
  under: Sheet
  /** What of it goes in front of the balls, if anything does. */
  over: Sheet | null
  /** The size of the ground it was painted on, when that was, and the frame on which it was last looked at. */
  ground: number
  at: number
  used: number
}
/** What of a universe is in view, in its own cells. */
interface Box { x0: number; y0: number; x1: number; y1: number }
interface Going { p: Placed; l: Live }
interface Shown { look: BallLook; mine: boolean; alpha: number }
/** The ball you are on: where it was drawn, in pixels, at how many of them to a cell, and how much of it there was. */
interface On { x: number; y: number; r: number; k: number; alpha: number }

const key = (i: number, j: number) => `${i},${j}`
const mod = (v: number, m: number) => ((v % m) + m) % m
const ALL: Box = { x0: 0, y0: 0, x1: W, y1: H }

export class Stage {
  readonly canvas: HTMLCanvasElement
  readonly g: CanvasRenderingContext2D
  atlas: Atlas
  dpr = 1
  /** Pixels to a CSS pixel at the most; and for how many seconds, one way and another, the frames have been slow to come. */
  private sharp = 2
  private labour = 0
  /** Set by whoever is taking stills: everything is painted on every frame, however long it takes. */
  exact = false
  /** Seconds of the clock it is given to one of everybody else's. */
  speed = 1
  /** The opening, while it is on: the camera is then never still, so nothing is put on a whole pixel. */
  act: Act | null = null
  /** Universes that are something else for now, by place, each drawn in cells. */
  cards: Map<string, (g: G) => void> | null = null
  /** Something printed on the ground of one universe. This and the cards stay up until they are well out of view. */
  print: { i: number; j: number; on: Print } | null = null
  /** Seconds since the page opened, for what fades in; and milliseconds, when this frame began. */
  private now = 0
  private began = 0
  private frame = 0
  private on: On | null = null
  private made = new Map<string, Universe>()
  /** Which way each universe is laid out, as whoever painted its ground found it, and those whose colours are known. */
  private lays = new Map<string, number>()
  private cast = new Set<string>()
  /** Grounds by place, then by size. */
  private grounds = new Map<string, Map<number, Ground>>()
  private wanted = new Map<string, { i: number; j: number; size: number; near: number }>()
  private out = new Map<number, { k: string; size: number; worker: number }>()
  private workers: Worker[] = []
  private busy: number[] = []
  private orders = 0
  private planLeft = 0
  /** Universes there was no time to make on this frame. */
  private short = 0
  /** Universes in view on the last frame that were not yet painted as they should be: what a picture of it waits for. */
  rough = 0
  private plates = new Map<string, Plate>()
  /** The plates to be painted again on this frame, and how many of them there is time for. */
  private due = new Set<string>()
  private quota = 4
  private fresh = 0
  private gap = 1 / 60
  /** Seconds between one painting of a plate and the next, as it has been going. */
  private every = 0.1
  /** Whether the clock is running, and what it said on the last frame. */
  private going = true
  private was = 0
  private balls = new WeakMap<Pal, Map<number, Canvas>>()
  /** When a card or a print was last in view. */
  private posted = 0

  constructor(canvas: HTMLCanvasElement, atlas: Atlas) {
    this.canvas = canvas
    this.g = canvas.getContext('2d', { alpha: false })!
    this.atlas = atlas
    this.hire()
  }

  private hire(): void {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return
    const n = clamp((navigator.hardwareConcurrency || 4) - 1, 1, 3)
    for (let w = 0; w < n; w++) {
      try {
        const worker = hand()
        worker.onmessage = (e: MessageEvent<Done>) => this.took(e.data)
        // A page that may not run a worker paints its grounds itself, one a frame.
        worker.onerror = () => this.fire()
        this.workers.push(worker)
        this.busy.push(0)
      } catch {
        this.fire()
        return
      }
    }
  }
  private fire(): void {
    for (const w of this.workers) w.terminate()
    this.workers = []
    this.out.clear()
  }

  /** Let go of all it holds: the workers, and the pictures. */
  close(): void {
    this.fire()
    this.open(this.atlas)
  }

  /** A new plane. */
  open(atlas: Atlas): void {
    this.atlas = atlas
    this.made.clear()
    this.lays.clear()
    this.cast.clear()
    this.cards = this.print = null
    for (const sizes of this.grounds.values()) for (const g of sizes.values()) g.picture.close?.()
    this.grounds.clear()
    this.plates.clear()
    this.wanted.clear()
    this.out.clear()
  }

  /** The universe at a place, made now if it has not been. */
  make = (i: number, j: number): Universe => {
    const k = key(i, j)
    let u = this.made.get(k)
    if (!u) {
      if (this.made.size > 3000) this.made.clear()
      this.made.set(k, (u = makeUniverse(this.atlas, i, j, this.lays.get(k))))
    }
    return u
  }
  /** Whether it is known how a universe is laid out: until then it is a great deal of work to make. */
  private found(i: number, j: number): boolean {
    const k = key(i, j)
    return !this.workers.length || this.lays.has(k) || this.made.has(k)
  }
  /** The same, if there is time for it on this frame. */
  private maybe(i: number, j: number): Universe | null {
    const known = this.made.get(key(i, j))
    if (known) return known
    if (this.planLeft <= 0) {
      this.short++
      return null
    }
    const t = performance.now()
    const u = this.make(i, j)
    this.planLeft -= performance.now() - t
    return u
  }

  resize(): void {
    const dpr = Math.min(this.sharp, window.devicePixelRatio || 1)
    const w = Math.round(this.canvas.clientWidth * dpr)
    const h = Math.round(this.canvas.clientHeight * dpr)
    if (w !== this.canvas.width || h !== this.canvas.height) {
      this.canvas.width = w
      this.canvas.height = h
    }
    this.dpr = dpr
  }

  /** How much is still to come: what a still waits for. */
  get waiting(): number {
    return this.out.size + this.short
  }
  /** How often a plate is painted again, in times a second: for whoever is timing it. */
  get rate(): number {
    return 1 / this.every
  }
  /** Whether this frame has taken as long as it should. */
  private get late(): boolean {
    return !this.exact && performance.now() - this.began > BURST
  }

  /* ---------------------------------------------------------------- grounds */

  private want(i: number, j: number, size: number, near: number): void {
    const k = key(i, j)
    if (this.grounds.get(k)?.has(size)) return
    if (this.print?.i === i && this.print.j === j) {
      this.keep(k, size, bake(this.atlas, this.make(i, j), size, this.print.on))
      return
    }
    for (const o of this.out.values()) if (o.k === k && o.size === size) return
    this.wanted.set(`${k}@${size}`, { i, j, size, near })
  }

  private pump(): void {
    const list = [...this.wanted.values()].sort((a, b) => a.near - b.near)
    if (this.workers.length) {
      for (const o of list) {
        const w = this.busy.findIndex((n) => n < 2)
        if (w < 0) break
        const id = ++this.orders
        this.busy[w]++
        this.out.set(id, { k: key(o.i, o.j), size: o.size, worker: w })
        this.workers[w].postMessage({ id, seed: this.atlas.seed, pin: this.atlas.pin, i: o.i, j: o.j, scale: o.size })
      }
    } else if (list.length) {
      const o = list[0]
      this.keep(key(o.i, o.j), o.size, bake(this.atlas, this.make(o.i, o.j), o.size))
    }
    // Only what this frame asked for is still wanted by the next.
    this.wanted.clear()
  }

  private took({ id, picture, lay }: Done): void {
    const o = this.out.get(id)
    if (!o) {
      picture.close()
      this.busy = this.busy.map((n) => Math.max(0, n - 1))
      return
    }
    this.busy[o.worker]--
    this.out.delete(id)
    this.lays.set(o.k, lay)
    this.keep(o.k, o.size, picture)
  }

  private keep(k: string, size: number, picture: Ground['picture']): void {
    let sizes = this.grounds.get(k)
    if (!sizes) this.grounds.set(k, (sizes = new Map()))
    sizes.set(size, { picture, scale: size, born: sizes.size ? -10 : this.now, used: this.frame })
    let total = 0
    const all: { k: string; size: number; g: Ground }[] = []
    for (const [place, s] of this.grounds) for (const [z, g] of s) {
      total += g.picture.width * g.picture.height
      all.push({ k: place, size: z, g })
    }
    if (total < BUDGET) return
    all.sort((a, b) => a.g.used - b.g.used)
    for (const a of all) {
      if (total < BUDGET * 0.8 || a.g.used >= this.frame - 1) break
      total -= a.g.picture.width * a.g.picture.height
      a.g.picture.close?.()
      this.grounds.get(a.k)?.delete(a.size)
    }
  }

  /* ---------------------------------------------------------------- plates */

  /**
   * Which plates to paint again on the next frame: those that have waited longest, and as many as leave the frames
   * coming easily. When there are too many for that, it is the machines that go in larger steps, down to four in a
   * second; then the frames that come slower, to keep them to it; and past a point both, and neither stops.
   */
  private queue(): void {
    this.due.clear()
    const seen: [string, Plate][] = []
    for (const e of this.plates) {
      if (e[1].used === this.frame) seen.push(e)
      else if (e[1].used < this.frame - 240) this.plates.delete(e[0])
    }
    // For an opening it is the frames that matter, and it is soon over.
    const most = Math.max(1, Math.min(seen.length || 4, seen.length * this.gap * (this.act ? OFTEN / 4 : OFTEN)))
    const room = this.gap < EASY || (!this.act && this.gap < SLOW && this.quota < (seen.length * this.gap) / STALE)
    this.quota = clamp(room ? this.quota * 1.02 + 0.12 : this.quota * 0.92, 1, most)
    seen.sort((a, b) => a[1].at - b[1].at)
    for (const [k] of seen.slice(0, Math.ceil(this.quota))) this.due.add(k)
  }

  private sheet(old: Sheet | null | undefined, w: number, h: number): Sheet {
    if (old && old.c.width === w && old.c.height === h) {
      old.g.setTransform(1, 0, 0, 1, 0, 0)
      return old
    }
    const c = makeCanvas(w, h)
    return { c, g: ctxOf(c) }
  }

  /** A universe's plate, painted again if it is its turn, or if there is a better ground to paint it on; none if it has yet to be begun. */
  private plate(u: Universe, ground: Ground, k: number, t: number, clock: number): Plate | null {
    const id = key(u.i, u.j)
    const old = this.plates.get(id)
    // One from so much further off that it is a blur is painted again at once, if there is time.
    const soft = !!old && !!this.act && old.under.c.width < W * k * 0.6 && this.fresh < FRESH && !!++this.fresh
    if (old && !this.exact && (this.late || (old.ground === ground.scale && !soft && !this.due.has(id)))) {
      old.used = this.frame
      return old
    }
    if (!old && !this.exact && (++this.fresh > FRESH || this.late)) return null
    if (old && this.going && old.used >= this.frame - 1) this.every += (Math.min(1, this.now - old.at) - this.every) * 0.05
    // It will be looked at till it is painted again, so it is painted as it will be halfway to then.
    if (!this.exact && this.going) {
      t += (this.every / 2) * this.speed
      clock += (this.every / 2) * this.speed
    }
    const w = Math.ceil(W * k)
    const h = Math.ceil(H * k)
    const under = this.sheet(old?.under, w, h)
    const { g } = under
    g.globalAlpha = 1
    g.imageSmoothingQuality = 'medium'
    g.drawImage(ground.picture, 0, 0, w, h)
    g.save()
    g.scale(w / W, h / H)
    g.lineCap = g.lineJoin = 'round'
    const going = this.machines(g, u, k, 0, 0, ALL, t, clock, 0, null)
    this.doors(g, u, k, t)
    g.restore()
    let over: Sheet | null = null
    if (going.some((x) => x.p.c.over)) {
      over = this.sheet(old?.over, w, h)
      over.g.clearRect(0, 0, w, h)
      over.g.save()
      over.g.scale(w / W, h / H)
      over.g.translate(0.5, 0.5)
      over.g.lineCap = over.g.lineJoin = 'round'
      this.fronts(over.g, u, going)
      over.g.restore()
    }
    const plate: Plate = { under, over, ground: ground.scale, at: this.now, used: this.frame }
    this.plates.set(id, plate)
    return plate
  }

  /** A universe small, as it is at this moment, on a canvas of someone else's; false if there is nothing to paint yet. */
  portrait(i: number, j: number, canvas: HTMLCanvasElement, t: number, clock: number): boolean {
    this.want(i, j, SIZES[0], 60)
    const sizes = this.grounds.get(key(i, j))
    const ground = sizes?.get(SIZES[0]) ?? [...(sizes?.values() ?? [])][0]
    const u = ground && this.maybe(i, j)
    if (!u) return false
    ground.used = this.frame
    const { width: w, height: h } = canvas
    const g = ctxOf(canvas)
    const k = w / W
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.imageSmoothingQuality = 'high'
    g.drawImage(ground.picture, 0, 0, w, h)
    g.scale(k, h / H)
    g.lineCap = g.lineJoin = 'round'
    const going = this.machines(g, u, k, 0, 0, ALL, t, clock, 1, null)
    g.translate(0.5, 0.5)
    for (const b of this.shown(u, k, 0, 0, t, 1, null, null)) this.ball(g, u, b, k, 1)
    g.globalAlpha = 1
    this.fronts(g, u, going)
    g.restore()
    return true
  }

  /* ---------------------------------------------------------------- drawing */

  draw(cam: Camera, t: number, clock: number, dive: Dive | null, rider: Rider | null): void {
    this.began = performance.now()
    const now = this.began / 1000
    // A frame that was a long time coming counts for no more than half a second: the page may have been put away.
    const dt = Math.min(0.5, now - this.now)
    this.gap += (dt - this.gap) * 0.08
    this.now = now
    // A computer that cannot keep up is better off with a softer picture than a jerky one. Not while it is still
    // painting grounds, though, which is hard work for any of them, and soon over.
    if (this.gap < HARD || this.exact) this.labour = 0
    else if (!this.waiting) this.labour += dt
    if (this.labour > 2.5 && this.dpr > 1) {
      this.sharp = Math.max(1, this.dpr - 0.5)
      this.labour = 0
    }
    this.resize()
    this.frame++
    this.fresh = 0
    this.going = t !== this.was
    this.was = t
    this.planLeft = clamp(this.gap * 300, 7, 24)
    this.short = this.rough = 0
    this.on = null
    const { g, canvas } = this
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    this.view(g, cam.x, cam.y, cam.k * this.dpr, canvas.width / 2, canvas.height / 2, canvas.width / 2, canvas.height / 2, t, clock, 0, dive, rider)
    if (this.on) this.sight(this.on)
    if (!this.act && this.now - this.posted > 2) this.strike()
    this.queue()
    this.pump()
  }

  /** Print something on the ground of a universe, at every size there is of it. */
  imprint(i: number, j: number, on: Print): void {
    this.print = { i, j, on }
    this.grounds.delete(key(i, j))
    for (const size of SIZES) this.want(i, j, size, 0)
  }

  /** Take down the cards and the print: what was under them is as it ever was. */
  strike(): void {
    if (this.print) {
      const k = key(this.print.i, this.print.j)
      this.grounds.delete(k)
      this.plates.delete(k)
      this.made.delete(k)
    }
    this.cards = this.print = null
  }

  /** Nothing of the wall, but only what `fn` draws, in CSS pixels. */
  alone(fn: (g: G) => void): void {
    this.resize()
    this.frame++
    this.g.setTransform(this.canvas.width / this.canvas.clientWidth, 0, 0, this.canvas.height / this.canvas.clientHeight, 0, 0)
    this.g.globalAlpha = 1
    fn(this.g)
    this.pump()
  }

  /**
   * Get a view ready before it is seen: the grounds asked for, and then for up to `ms` the universes made and their
   * plates painted. The long jobs, which are to deal out the worlds there and round about, are left alone unless there
   * is all the `time` in the world. How much of it is ready, from 0 to 1, and whether all of those are done.
   */
  ready(cam: Camera, t: number, ms: number, time = false): { part: number; dealt: boolean } {
    const began = (this.began = performance.now())
    const spent = () => performance.now() - began > ms
    const k = cam.k * this.dpr
    const size = SIZES.find((s) => s >= k * 0.88) ?? SIZES[SIZES.length - 1]
    const [w, h] = [this.canvas.width / 2 / k, this.canvas.height / 2 / k]
    const [i0, i1, j0, j1] = [Math.floor((cam.x - w) / W), Math.floor((cam.x + w) / W), Math.floor((cam.y - h) / H), Math.floor((cam.y + h) / H)]
    this.fresh = -Infinity
    this.planLeft = ms
    let [all, done, dealt] = [0, 0, true]
    // The doors at the edge are the colours of what is through them; and a window near by shows what is.
    const deal = (i: number, j: number) => {
      if (this.cast.has(key(i, j))) return
      if (!time || spent()) return void (dealt = false)
      castOf(this.atlas, i, j)
      this.cast.add(key(i, j))
    }
    for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) {
      deal(i, j)
      const to = k < CLOSE ? null : this.atlas.wormhole(i, j)
      if (to) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) deal(to[0] + a, to[1] + b)
    }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const id = key(i, j)
      if (this.cards?.has(id)) continue
      all++
      this.want(i, j, size, 500 + Math.hypot((i + 0.5) * W - cam.x, (j + 0.5) * H - cam.y))
      const ground = this.grounds.get(id)?.get(size)
      if (!ground) continue
      ground.used = this.frame
      const plate = this.plates.get(id)
      if (plate) plate.used = this.frame - 1
      const u = this.made.get(id) ?? (spent() ? null : this.maybe(i, j))
      if (u && k < CLOSE && !plate && !spent()) this.plate(u, ground, k, t, t)
      if (u && (k >= CLOSE || this.plates.has(id))) done++
    }
    this.short = 0
    return { part: all ? done / all : 1, dealt }
  }

  /**
   * The plane about (x, y) at `k` pixels a cell, with that point at (cx, cy) and everything within (rx, ry) of it in
   * view. `depth` is how many windows it is seen through.
   */
  private view(g: G, x: number, y: number, k: number, cx: number, cy: number, rx: number, ry: number, t: number, clock: number, depth: number, dive: Dive | null, rider: Rider | null): void {
    const i0 = Math.floor((x - rx / k) / W)
    const i1 = Math.floor((x + rx / k) / W)
    const j0 = Math.floor((y - ry / k) / H)
    const j1 = Math.floor((y + ry / k) / H)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const far = Math.hypot((i + 0.5) * W - x, (j + 0.5) * H - y) + depth * 30
      this.universe(g, i, j, k, cx + (i * W - x) * k, cy + (j * H - y) * k, { x0: x - rx / k - i * W, y0: y - ry / k - j * H, x1: x + rx / k - i * W, y1: y + ry / k - j * H }, t, clock, depth, far, dive, rider)
    }
    if (depth) return
    // The next ring out, so a pan runs onto ground that is already there; and planned, if this frame has time over.
    const size = k < SIZES[0] * 1.4 ? SIZES[0] : SIZES[1]
    const late = this.short
    for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) {
      if (j >= j0 && j <= j1 && i >= i0 && i <= i1) continue
      this.want(i, j, size, 100 + Math.hypot((i + 0.5) * W - x, (j + 0.5) * H - y))
      if (!late && this.planLeft > 4 && this.found(i, j)) this.maybe(i, j)
    }
    this.short = late
    if (k < CLOSE) return
    // And what is round the far end of any wormhole in view, so a dive comes out somewhere finished.
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const to = this.atlas.wormhole(i, j)
      if (!to) continue
      const near = 200 + Math.hypot((i + 0.5) * W - x, (j + 0.5) * H - y)
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) this.want(to[0] + a, to[1] + b, SIZES[1], near + Math.abs(a) + Math.abs(b))
    }
  }

  private universe(g: G, i: number, j: number, k: number, ox: number, oy: number, box: Box, t: number, clock: number, depth: number, far: number, dive: Dive | null, rider: Rider | null): void {
    // On whole pixels, or the edges would show. But while the camera is gliding that would be a shiver: then each runs
    // on under the next, which covers it.
    const glide = this.act && !depth
    const L = glide ? ox : Math.round(ox)
    const Tp = glide ? oy : Math.round(oy)
    const R = glide ? ox + W * k : Math.round(ox + W * k)
    const B = glide ? oy + H * k : Math.round(oy + H * k)
    const more = glide ? 1 : 0
    const card = depth ? undefined : this.cards?.get(key(i, j))
    if (card) {
      this.posted = this.now
      g.save()
      g.beginPath()
      g.rect(L, Tp, R - L + more, B - Tp + more)
      g.clip()
      g.translate(L, Tp)
      g.scale(k, k)
      card(g)
      g.restore()
      return
    }
    // The ground wanted, and the best there is of it meanwhile.
    const size = SIZES.find((s) => s >= k * 0.88) ?? SIZES[SIZES.length - 1]
    this.want(i, j, size, far)
    const sizes = this.grounds.get(key(i, j))
    let ground = sizes?.get(size) ?? null
    if (!ground && sizes) for (const s of sizes.values()) if (!ground || Math.abs(s.scale - k) < Math.abs(ground.scale - k)) ground = s

    const u = ground || this.found(i, j) ? this.maybe(i, j) : null
    if (!u || !ground || ground.scale !== size || this.now - ground.born < 0.4) this.rough++
    const printed = this.print?.i === i && this.print.j === j ? this.print : null
    if (printed) this.posted = this.now
    g.save()
    g.beginPath()
    g.rect(L, Tp, R - L + more, B - Tp + more)
    g.clip()
    // Until it is painted, a sheet of its own colour.
    if (!ground || this.now - ground.born < 0.4) {
      g.fillStyle = palOf(this.atlas, i, j).ground
      g.fillRect(L, Tp, R - L + more, B - Tp + more)
    }
    if (!ground) {
      g.restore()
      return
    }
    ground.used = this.frame
    const fade = clamp((this.now - ground.born) / 0.4)
    g.globalAlpha = fade
    g.imageSmoothingEnabled = true
    g.imageSmoothingQuality = 'medium'
    const small = k < CLOSE && !depth && !(dive && dive.i === i && dive.j === j)
    const plate = u && small ? this.plate(u, ground, k, t, clock) : null
    if (u && printed && k > SIZES[SIZES.length - 1]) {
      // Nearer than any ground is painted for, so it is painted there and then.
      g.save()
      g.translate(L, Tp)
      g.scale(k, k)
      lay(g, this.atlas, u, k, printed.on)
      g.restore()
    } else g.drawImage(plate ? (plate.under.c as CanvasImageSource) : ground.picture, L, Tp, R - L + more, B - Tp + more)
    // Not made yet, or no time to draw it: the ground will do, for a frame or two.
    if (!u || (small && !plate && this.late)) {
      g.restore()
      return
    }
    g.save()
    g.translate(L, Tp)
    g.scale((R - L) / W, (B - Tp) / H)
    const shown = this.shown(u, k, L, Tp, t, depth, dive, rider)
    if (plate) {
      g.translate(0.5, 0.5)
      for (const b of shown) this.ball(g, u, b, k, fade)
      g.restore()
      g.globalAlpha = fade
      if (plate.over) g.drawImage(plate.over.c as CanvasImageSource, L, Tp, R - L + more, B - Tp + more)
    } else {
      const going = this.machines(g, u, k, L, Tp, box, t, clock, depth, dive)
      g.translate(0.5, 0.5)
      for (const b of shown) this.ball(g, u, b, k, fade)
      g.globalAlpha = fade
      this.fronts(g, u, going)
      g.translate(-0.5, -0.5)
      this.doors(g, u, k, t, shown, fade)
      g.restore()
    }
    g.restore()
  }

  /** What moves in a universe that is not a ball: its weather, its pictures, its machines, and what is through its window. */
  private machines(g: G, u: Universe, k: number, L: number, Tp: number, box: Box, t: number, clock: number, depth: number, dive: Dive | null): Going[] {
    const { realm, pal } = u
    if (realm.weather) {
      g.save()
      realm.weather(g, pal, clock, seeded(u))
      g.restore()
    }
    for (const { p, x, y, seed } of hung(u)) {
      if (!p.live || x > box.x1 || y > box.y1 || x + p.w < box.x0 || y + p.h < box.y0) continue
      g.save()
      g.translate(x, y)
      p.live(g, pal, clock, makeRng(seed), p.w, p.h)
      g.restore()
    }
    g.save()
    g.translate(0.5, 0.5)
    const going: Going[] = []
    for (const { placed: p, track } of u.stands) {
      if (p.x < box.x0 - 6 || p.x > box.x1 + 6 || p.y < box.y0 - 5 || p.y > box.y1 + 5) continue
      const { tau, T } = beatOf(track, p, t)
      const led = going[going.length - 1]
      const l = live(g, pal, p.segs, p.dur, T, tau, p.n, p.flip, clock, !!p.prev && !(led?.p === p.prev && led.l.led), p.next, t)
      going.push({ p, l })
      g.save()
      g.translate(p.x, p.y)
      g.scale(p.flip, 1)
      p.c.draw(l, p.s)
      g.restore()
    }
    if (u.hole) this.window(g, u, k, L, Tp, t, clock, depth, dive)
    g.restore()
    return going
  }

  /** What of the machines stands in front of the balls; but not in front of a round window, any more than the rest of them does. */
  private fronts(g: G, { hole, realm }: Universe, going: Going[]): void {
    g.save()
    if (hole) {
      const r = HOLE + 0.13 + realm.ring.lw
      g.beginPath()
      g.rect(-1, -1, W + 1, H + 1)
      g.moveTo(hole.x + r, hole.y)
      g.arc(hole.x, hole.y, r, 0, TAU)
      g.clip('evenodd')
    }
    for (const { p, l } of going) {
      if (!p.c.over) continue
      l.g = g
      g.save()
      g.translate(p.x, p.y)
      g.scale(p.flip, 1)
      p.c.over(l, p.s)
      g.restore()
    }
    g.restore()
  }

  /** A door is in front of whatever stands beside it, and a ball in front of the door for as long as it is over it. */
  private doors(g: G, u: Universe, k: number, t: number, shown: Shown[] = [], fade = 1): void {
    if (k <= 9) return
    g.save()
    g.translate(0.5, 0.5)
    for (const side of [0, 1, 2, 3] as const) {
      this.door(g, u, side, t, (x, y) => {
        for (const b of shown) if (Math.hypot(b.look.x - x, b.look.y - y) < 0.9) this.ball(g, u, b, k, fade)
      })
    }
    g.restore()
  }

  /* ---------------------------------------------------------------- balls */

  /** Every ball there is to be seen in a universe. */
  private shown(u: Universe, k: number, L: number, Tp: number, t: number, depth: number, dive: Dive | null, rider: Rider | null): Shown[] {
    const out: Shown[] = []
    u.tracks.forEach((track, n) => {
      for (const b of ballsOn(track, t, ACROSS)) {
        const p = trackAt(track, b.age)
        // Past either end of its track a ball runs on, half in this hand and half in the next one's.
        const past = b.age < 0 ? b.age : Math.max(0, b.age - track.dur)
        if (p.hidden || (past && !(past < 0 ? track.from : track.to))) continue
        if (past) {
          p.x += Math.cos(p.angle) * past * V
          p.y += Math.sin(p.angle) * past * V
        }
        // It draws in a little at a door; into a wormhole it goes on down until it is the size of the ones in there.
        const into = (age: number, end: unknown) => (end ? 0.86 + 0.14 * clamp(Math.abs(age) / 0.24) : REST + (1 - REST) * clamp(age / 0.42))
        const scale = Math.min(into(b.age, track.from), into(track.dur - b.age, track.to)) * p.scale
        if (scale <= 0.03) continue
        // A ball in the mouth of a wormhole being gone through is let fade: it would otherwise fill the screen.
        const mouth = dive && u.hole && dive.i === u.i && dive.j === u.j && Math.hypot(p.x - u.hole.x, p.y - u.hole.y) < HOLE + 0.5
        const look = { x: p.x, y: p.y, r: BALL * scale, spin: past ? rollPast(u, track, b.age, (i, j) => this.made.get(key(i, j))) : rollAt(track, b.age), stretch: 1, angle: p.angle }
        const mine = !!rider && !depth && rider.i === u.i && rider.j === u.j && rider.track === n && rider.n === b.n && !past
        const alpha = mouth ? 1 - clamp(dive.f * 2.6) : 1
        if (mine) this.on = { x: L + (look.x + 0.5) * k, y: Tp + (look.y + 0.5) * k, r: look.r * k, k, alpha }
        out.push({ look, mine, alpha })
      }
    })
    return out
  }

  private ball(g: G, u: Universe, b: Shown, k: number, fade: number): void {
    g.globalAlpha = fade * b.alpha
    if (k < SMALL) {
      // Small enough to be a picture of itself, one of sixteen for how far round it has got.
      const s = this.small(u, k)
      const n = mod(Math.round((b.look.spin / TAU) * TURNS), TURNS)
      const e = (ROOM * b.look.r) / BALL
      g.drawImage(s as CanvasImageSource, n * s.height, 0, s.height, s.height, b.look.x - e, b.look.y - e, e * 2, e * 2)
    } else u.realm.ball(g, b.look, u.pal)
    if (b.mine) this.act?.dress(g, b.look, k)
  }

  /** A realm's ball at every turn, side by side, at least `k` pixels to a cell. */
  private small(u: Universe, k: number): Canvas {
    let sizes = this.balls.get(u.pal)
    if (!sizes) this.balls.set(u.pal, (sizes = new Map()))
    const q = k <= 14 ? 14 : k <= 20 ? 20 : k <= 28 ? 28 : SMALL
    let c = sizes.get(q)
    if (c) return c
    const s = Math.ceil(ROOM * 2 * q)
    c = makeCanvas(s * TURNS, s)
    const g = ctxOf(c)
    g.lineCap = g.lineJoin = 'round'
    for (let n = 0; n < TURNS; n++) {
      g.save()
      g.beginPath()
      g.rect(n * s, 0, s, s)
      g.clip()
      g.translate((n + 0.5) * s, s / 2)
      g.scale(s / (ROOM * 2), s / (ROOM * 2))
      u.realm.ball(g, { x: 0, y: 0, r: BALL, spin: (n / TURNS) * TAU, stretch: 1, angle: 0 }, u.pal)
      g.restore()
    }
    sizes.set(q, c)
    return c
  }

  /** The ball you are on: one thin ring round it, over everything, in pixels. */
  private sight({ x, y, r, k, alpha }: On): void {
    const { g, canvas } = this
    const out = this.act ? this.act.ring : 1
    if (out <= 0) return
    // The nearer the camera, the fainter: on a ride the ball is in the middle of the screen anyway.
    const px = this.dpr
    const far = smooth(ramp01(Math.min(canvas.width, canvas.height) / k, RIDE, WALL))
    const lw = Math.max(px * lerp(1.1, 1.3, far), r * 0.034)
    const gap = r * lerp(0.28, 0.44, far) + px * 0.7
    const at = r + (gap + lw / 2) * out
    g.save()
    // It comes out from behind the ball, and down a wormhole it goes when the ball does.
    g.globalAlpha = Math.min(1, out * 3) * alpha
    // The dark line is outside the light one only: the light one is seen on dark worlds, and the dark one on light worlds.
    disc(g, x, y, at + lw)
    paint(g, null, `rgba(14,18,40,${lerp(0.3, 0.44, far)})`, lw)
    disc(g, x, y, at)
    paint(g, null, `rgba(255,255,255,${lerp(0.5, 0.82, far)})`, lw)
    g.restore()
  }

  /* ---------------------------------------------------------------- doors and windows */

  /**
   * This universe's half of a door: the whole ring in its own hand, which the edge of the panel cuts. The eye is the
   * colour of the place beyond, turning.
   */
  private door(g: G, u: Universe, side: Dir, t: number, front?: (x: number, y: number) => void): void {
    const door = this.atlas.doors(u.i, u.j)[side]
    const wall = side === 0 || side === 2
    const x = side === 0 ? W - 0.5 : side === 2 ? -0.5 : door.at
    const y = side === 1 ? H - 0.5 : side === 3 ? -0.5 : door.at
    // Which side a ball is on now: it swells as one goes through.
    const s = mod(t - door.phase, BEAT)
    const pulse = Math.max(1 - ramp01(s, 0, 0.5), ramp01(s, BEAT - 0.25, BEAT))
    const into = palOf(this.atlas, u.i + DX[side], u.j + DY[side])
    const { ring } = u.realm
    const glow = into.glow ?? into.ground
    g.save()
    g.translate(x, y)
    if (!wall) g.rotate(Math.PI / 2)
    const grow = 1 + 0.045 * pulse
    g.scale(grow, grow)
    hoop(g, ring, 0.31, 0.56, 0.2, 0.45)
    oval(g, 0, 0, 0.2, 0.45)
    g.fillStyle = into.deep ?? into.ink
    g.fill()
    g.strokeStyle = glow
    g.lineWidth = 0.03
    g.globalAlpha *= 0.75
    const turn = (door.dir === 0 || door.dir === 1 ? 1 : -1) * t * 1.3
    g.beginPath()
    for (let a = 0; a < 3; a++) for (let n = 0; n <= 12; n++) {
      const f = n / 12
      const th = turn + (a / 3) * TAU + f * 3.4
      const r = 0.93 - f * 0.8
      const px = Math.cos(th) * 0.2 * r
      const py = Math.sin(th) * 0.45 * r
      n ? g.lineTo(px, py) : g.moveTo(px, py)
    }
    g.stroke()
    if (front) {
      rim(g, ring, 0.31 + ring.lw, 0.56 + ring.lw)
      g.clip()
      g.scale(1 / grow, 1 / grow)
      if (!wall) g.rotate(-Math.PI / 2)
      g.translate(-x, -y)
      front(x, y)
    }
    g.restore()
  }

  /** A wormhole: the far universe, live, through a round window. */
  private window(g: G, u: Universe, k: number, L: number, Tp: number, t: number, clock: number, depth: number, dive: Dive | null): void {
    const { x, y, to } = u.hole!
    const s = mod(t, BEAT)
    const pulse = Math.max(1 - ramp01(s, 0, 0.6), ramp01(s, BEAT - 0.35, BEAT))
    g.save()
    g.translate(x, y)
    hoop(g, u.realm.ring, HOLE + 0.13 + pulse * 0.015, HOLE + 0.13 + pulse * 0.015, HOLE, HOLE)
    disc(g, 0, 0, HOLE)
    g.clip()
    const r = HOLE * k
    // Through the window, the far window is only its eye, so that it does not go on for ever. But a dive ends on
    // the far side, where that window shows where it came from: so as the dive goes on, what is through it comes
    // in, and by the end the two pictures are the same.
    const coming = depth === 1 && dive ? ramp01(dive.f, COMES, 1) : 0
    const there = coming > 0 ? this.maybe(...to) : null
    if ((depth || r < 13 || (this.act && !this.made.has(key(...to)))) && !(coming > 0 && there?.hole)) {
      // A window in a window: the eye, and no further down.
      g.fillStyle = '#0b1030'
      g.fill()
      g.strokeStyle = '#8fb1ff'
      g.lineWidth = 0.04
      for (let a = 0; a < 4; a++) {
        g.beginPath()
        for (let n = 0; n <= 20; n++) {
          const f = n / 20
          const th = -t * 1.2 + (a / 4) * TAU + f * 3.8
          const px = Math.cos(th) * HOLE * (1 - f * 0.9)
          const py = Math.sin(th) * HOLE * (1 - f * 0.9)
          n ? g.lineTo(px, py) : g.moveTo(px, py)
        }
        g.stroke()
      }
    } else if (coming > 0 && there?.hole) {
      // Seen through the window being dived into: the far window's eye, with what is through it coming in over it.
      const edge = Math.max(this.canvas.width, this.canvas.height)
      const cx = L + (x + 0.5) * k
      const cy = Tp + (y + 0.5) * k
      g.fillStyle = '#0b1030'
      g.fill()
      g.strokeStyle = '#8fb1ff'
      g.lineWidth = 0.04
      for (let a = 0; a < 4; a++) {
        g.beginPath()
        for (let n = 0; n <= 20; n++) {
          const f = n / 20
          const th = -t * 1.2 + (a / 4) * TAU + f * 3.8
          const px = Math.cos(th) * HOLE * (1 - f * 0.9)
          const py = Math.sin(th) * HOLE * (1 - f * 0.9)
          n ? g.lineTo(px, py) : g.moveTo(px, py)
        }
        g.stroke()
      }
      const was = g.globalAlpha
      g.globalAlpha = was * coming * coming * (3 - 2 * coming)
      this.through(g, there, k, cx, cy, r, edge, t, clock)
      g.globalAlpha = was
    } else {
      const there = this.maybe(...to)
      if (there?.hole) {
        const f = dive && dive.i === u.i && dive.j === u.j ? dive.f : 0
        // At rest the far side is small; by the end of a dive it is as large as it will be on arriving.
        const inner = k * REST ** (1 - f) * (dive?.grow ?? 1) ** -f
        const edge = Math.max(this.canvas.width, this.canvas.height)
        g.save()
        g.setTransform(1, 0, 0, 1, 0, 0)
        const cx = L + (x + 0.5) * k
        const cy = Tp + (y + 0.5) * k
        this.view(g, to[0] * W + there.hole.x + 0.5, to[1] * H + there.hole.y + 0.5, inner, cx, cy, Math.min(r, edge), Math.min(r, edge), t, clock, depth + 1, dive, null)
        g.restore()
        // The curve of the glass.
        const shade = g.createRadialGradient(0, 0, HOLE * 0.55, 0, 0, HOLE)
        shade.addColorStop(0, 'rgba(6,10,40,0)')
        shade.addColorStop(1, `rgba(6,10,40,${0.55 * (1 - f)})`)
        g.fillStyle = shade
        g.fillRect(-1, -1, 2, 2)
      } else {
        g.fillStyle = '#0b1030'
        g.fill()
      }
    }
    g.restore()
  }

  /** What is through a window, drawn over its eye: the universe on the other side, as it is seen from there. */
  private through(g: G, there: Universe, k: number, cx: number, cy: number, r: number, edge: number, t: number, clock: number): void {
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    this.view(g, there.i * W + there.hole!.x + 0.5, there.j * H + there.hole!.y + 0.5, k * REST, cx, cy, Math.min(r, edge), Math.min(r, edge), t, clock, 2, null, null)
    g.restore()
  }
}

/** Pictures of a ball going round once, and half the side of one, in cells: room for its line and its shadow. */
const TURNS = 16
const ROOM = 0.42

/** The outside of a ring. */
function rim(g: G, ring: Realm['ring'], ax: number, ay: number): void {
  if (ring.shape) {
    g.beginPath()
    if (ring.shape === 'square') g.rect(-ax, -ay, ax * 2, ay * 2)
    else {
      const s = ax * 0.34
      g.moveTo(-ax + s, -ay)
      for (const [px, py] of [[ax - s, -ay], [ax - s, -ay + s], [ax, -ay + s], [ax, ay - s], [ax - s, ay - s], [ax - s, ay], [-ax + s, ay], [-ax + s, ay - s], [-ax, ay - s], [-ax, -ay + s], [-ax + s, -ay + s]]) g.lineTo(px, py)
      g.closePath()
    }
  } else oval(g, 0, 0, ax, ay)
}

/** The ring of a door or a wormhole, in a realm's own hand: outside radii and inside radii. */
function hoop(g: G, ring: Realm['ring'], ax: number, ay: number, bx: number, by: number): void {
  rim(g, ring, ax, ay)
  paint(g, ring.fill, ring.ink, ring.lw * 2)
  if (ring.bead) {
    const n = ring.n ?? 14
    const mx = (ax + bx) / 2
    const my = (ay + by) / 2
    const r = Math.min(ax - bx, ay - by) * 0.26
    g.fillStyle = ring.bead
    g.beginPath()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU
      g.moveTo(Math.cos(a) * mx + r, Math.sin(a) * my)
      g.arc(Math.cos(a) * mx, Math.sin(a) * my, r, 0, TAU)
    }
    g.fill()
  }
  oval(g, 0, 0, bx + ring.lw * 0.5, by + ring.lw * 0.5)
  paint(g, null, ring.ink, ring.lw)
}

/** The same dice for a universe's weather on every frame. */
const seeded = (u: Universe): Rng => makeRng(`${u.seed}#weather`)
