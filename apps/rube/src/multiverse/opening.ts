import { clamp, lerp } from '../../../../src/core/ease'
import { H, PH, PW, SHORT, W } from './atlas'
import { BALL, BLUE, TAU, V, disc, paint, type BallLook, type G, type Run } from './kit'
import { PAPER, set, write } from './letters'
import { boarded, next, rollAt, trackAt, type Rider } from './plan'
import type { Camera, Stage } from './stage'

/**
 * The opening: the name, one word at a time, each with the thing it is the word for and at the size of it.
 *
 * All there is to be seen is blue, and BLUE is printed on it. It rolls over, once, as the camera pulls back; and it is a
 * ball, which comes to rest with its word the right way up, over BALL. The camera pulls back again, and the ball is one
 * of hundreds, and ten of the worlds they go through are the letters of MULTIVERSE. Then it goes in after the same ball.
 *
 * It is one shot of one real ball on the real wall, drawn by the stage. Where the camera is and what the clock says are
 * worked out from how far into it we are, with nothing carried from frame to frame, so it can be stopped on any of them.
 * Nothing is ever faded out: a word is left behind, or gone past, or too small to read.
 */

/** What there is to see it on, in CSS pixels; and how much more of the canvas runs on to the right of that, under the card. */
export interface Size { w: number; h: number; over?: number }

/** A camera is over the middle of what can be seen. The stage draws about the middle of the canvas. */
export const beside = (cam: Camera, { over = 0 }: Size): Camera => (over ? { ...cam, x: cam.x + over / 2 / cam.k } : cam)

/** Where it leaves off, for whoever rides on from there. */
export interface Left { cam: Camera; t: number; rider: Rider }

/** Seconds in: back from the blue, back from the ball, and in again; how long each takes; and three moments to stop on. */
const BACK = 1.15
const [OUT, FOR_OUT] = [BACK, 2.15]
const [WALL, FOR_WALL] = [3.1, 2.7]
const [IN, FOR_IN] = [6.05, 2.5]
const STILLS = [0, 3.1, 5.9]
/** How long going in takes if there is a hand on it and it cannot wait. */
const HURRY = 1.3
/** The longest that the blue is held for the wall to be painted, and how long after that the wall is first seen. */
const PATIENCE = 6
const UNSEEN = 2.6

/** How long its ball must have to go before it is down a wormhole: until the opening is over, and a while more. */
const STAY = 9
/** As much plain track as is wanted before it, in cells. */
const LONG = 2.5

/** How far under the middle of its ball the top of BALL is, in cells: just clear of the line. */
const UNDER = 0.306

/** Seconds in which a ball rolls round once. */
const TURN = (TAU * BALL) / V
/** Seconds that the camera is behind a ball being ridden, and a little of what it knows of where that will be: as in `main.ts`. */
const LAG = 1 / 5.5

/** From 0 to 1: off gently, and then a long time coming to rest. */
const settle = (u: number): number => {
  const x = clamp(u)
  return x * x * x * (35 + x * (-105 + x * (126 + x * (-70 + x * 15))))
}
const smooth = (u: number): number => {
  const x = clamp(u)
  return x * x * (3 - 2 * x)
}
/** How far a thing has gone whose speed goes smoothly from 0 to 1 in the first 1. */
const gather = (u: number): number => (u <= 0 ? 0 : u >= 1 ? u - 0.5 : u * u * u - (u * u * u * u) / 2)

const blue = set('BLUE')
const ball = set('BALL')
/** The letters of the last word, each in the colours of a world. None is blue: that is the ball's. */
const SHEETS: [letter: string, ground: string, ink: string][] = [
  ['M', '#c9652f', '#f6e3bd'], ['U', '#ffd21a', '#12100d'], ['L', '#140b26', '#ff9ad0'], ['T', '#f4f1e6', '#d3271f'], ['I', '#148f5c', '#fbf4e4'],
  ['V', '#bd3633', '#fff1b6'], ['E', '#ece3d1', '#1d1b1a'], ['R', '#1f4a52', '#f2c233'], ['S', '#f9b9d0', '#8c1f4e'], ['E', '#0c0c0d', '#fbfbf8'],
]

/** The ball it is about, and where that is when it stops over its name: its place in the universe, and the time. */
interface Spot { rider: Rider; run: Run; x: number; y: number; at: number; level: number }

/** How near the camera is at each stop, and where it is when it sees the wall. */
interface Shots { all: number; one: number; many: number; near: number; blue: number; low: number; x: number; y: number; size: string }

export class Opening {
  /** Seconds in. */
  s = 0
  /** Nothing is to be printed on the blue while that is all there is: there is something else there. */
  blank = false
  private stage: Stage
  /** How near a ball is ridden. */
  private near: () => number
  private calm: boolean
  private spot: Spot | null = null
  private shots: Shots | null = null
  /** Tall screens have a smaller BALL. */
  private cap = 0.18
  /** When the camera begins to go in, and how long it has for it. */
  private go = IN
  private long = FOR_IN
  /** Clock that was made up for being hurried. */
  private made = 0
  /** When the wall began to be painted, and whether it will be done in time. */
  private began = 0
  private set = false

  constructor(stage: Stage, near: () => number, calm: boolean) {
    this.stage = stage
    this.near = near
    this.calm = calm
  }

  /** The universe that its ball is from, once there is one. */
  get at(): [number, number] | null {
    return this.spot && [this.spot.rider.i, this.spot.rider.j]
  }

  /** Where it leaves off if it is left now. */
  left(size: Size): Left | null {
    if (!this.spot) return null
    const { cam, t } = this.see(this.s, size)
    return { cam, t, rider: this.ball(t).rider }
  }

  /** Someone has a hand on it: in after the ball at once, from wherever it has got to. */
  hurry(): void {
    if (!this.spot || this.go < IN || this.s >= this.go) return
    this.go = this.s
    this.long = HURRY
  }

  /** The next frame, `dt` seconds on. Says where it leaves off when it is over. */
  step(dt: number, size: Size): Left | null {
    if (!this.spot) {
      // The first frame wants nothing of the wall, and is there before any of it is.
      this.draw(size)
      if (this.began) this.find()
      this.began = performance.now()
      return null
    }
    const hurried = this.go < IN
    if (this.s + dt < BACK || this.set || hurried) this.s += dt
    if (hurried) this.made += dt * Math.max(0, 1 - this.pace(this.s)) * smooth((this.s - this.go) / 0.5)
    this.prepare(size)
    this.draw(size)
    if (this.calm ? !hurried && this.s < STILLS.length * 1.5 : this.s < this.go + this.long) return null
    this.stage.act = null
    return this.left(size)
  }

  /** For whoever takes the stills. */
  seek(s: number, size: Size): void {
    if (!this.spot) this.find()
    this.s = s
    this.set = true
    this.draw(size)
  }

  /* ---------------------------------------------------------------- what it is of */

  /**
   * A ball with a long level stretch of plain track before it, in the Bauhaus, where that is a black line on paper; and
   * with nothing close by to spoil the look of its name. As near home as there is one.
   */
  private find(): void {
    const { stage } = this
    let best: Spot | null = null
    let most = -Infinity
    for (let r = 0; r < 4 && most < LONG; r++) for (let b = -r; b <= r && most < LONG; b++) for (let a = -r; a <= r && most < LONG; a++) {
      if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue
      for (let n = 0; n < PW * PH; n++) {
        const [i, j] = [a * PW + (n % PW), b * PH + Math.floor(n / PW)]
        if (stage.atlas.realm(i, j) !== 'bauhaus') continue
        const u = stage.make(i, j)
        u.tracks.forEach((track, k) => {
          let [from, to] = [0, 0]
          track.items.forEach((item, m) => {
            const c = item.cell
            const on = track.items[m + 1]?.cell
            if (!c || c.in || c.out) return
            const before = track.items[m - 1]?.cell
            if (!before || before.in || before.out) from = c.x - (c.half === 'out' ? 0 : 0.5)
            to = c.x + (c.half === 'in' ? 0 : 0.5)
            if (on && !on.in && !on.out) return
            const up = TURN * V * track.rate + 0.1
            if (to - from < up + 0.5 || c.y === H - 1) return
            const x = Math.max(from + up, to - 1.2)
            const door = x < 1 || x > W - 2
            const under = u.stands.some(({ placed: { cells } }) => cells.some((d) => d[1] > c.y && d[1] < c.y + 4) && Math.abs(cells.reduce((sum, d) => sum + d[0], 0) / cells.length - x) < 1)
            const good = Math.min(LONG, to - from) - (door ? 2 : 0) - (under ? 1 : 0)
            if (good <= most) return
            let age = item.start + item.dur
            while (trackAt(track, age).x > x) age -= 1 / 960
            const rider = { i, j, track: k, n: 20 }
            const at = boarded(u, rider) + age
            // It is ridden from here on, so not one that would soon be back.
            if (!this.stays(rider, at + STAY) || stage.atlas.circuit(i, j, track.from?.side ?? null, SHORT - 1)) return
            most = good
            best = { rider, run: u.runs.find((run) => run.cells.includes(c))!, x, y: c.y, at, level: rollAt(track, age) }
          })
        })
      }
    }
    // A plane without one within twenty deals of home has yet to be seen.
    if (!best) throw new Error('multiverse: nowhere for the name')
    const spot: Spot = (this.spot = best)
    this.shots = null
    const { i, j } = spot.rider
    const { pal, free } = stage.make(i, j)
    // Nothing is to hang so near under the name that it would be in the way of it.
    for (let c = Math.floor(spot.x - 0.4); c <= Math.floor(spot.x + 1.4); c++) free[(spot.y + 1) * W + c] = false
    stage.imprint(i, j, (g, run, draw) => (run === spot.run ? this.caption(g, spot, pal.ink, draw) : draw()))
    stage.act = { ring: 0, dress: (g, look, k) => this.dress(g, look, k) }
  }

  /** Whether a ball is still on this part of the wall at a time to come. */
  private stays(r: Rider, until: number): boolean {
    for (;;) {
      const u = this.stage.make(r.i, r.j)
      const track = u.tracks[r.track]
      if (boarded(u, r) + track.dur > until) return true
      if (!track.to) return false
      r = next(this.stage.make, r)
    }
  }

  /** BALL, under its line. The ruler over the line leaves off to either side: there is nothing here to be measured. */
  private caption(g: G, { x, y }: Spot, ink: string, draw: () => void): void {
    const [from, to] = [x - 1.35, x + 1.35]
    g.save()
    g.beginPath()
    g.rect(-1, -1, W + 1, H + 1)
    g.rect(from, y - 0.42, to - from, 0.21)
    g.clip('evenodd')
    draw()
    g.restore()
    for (const end of [from, to]) {
      disc(g, end, y - 0.26, 0.035)
      paint(g, ink)
    }
    write(g, ball.letters, x - (ball.w * this.cap) / 2, y + UNDER, this.cap, ink)
  }

  /** BLUE, which goes round with the ball. While it can be read there is nothing else on it; and once it could not be, it is gone. */
  private dress(g: G, look: BallLook, k: number): void {
    const { shots, spot, s, go } = this
    if (!shots || !spot) return
    const read = (near: number) => clamp((near * look.r - 6) / 6)
    const there = read(k) * (s < go ? 1 : read(this.back(go, shots) * this.stage.dpr) * (1 - smooth(((s - go) / this.long) * 1.6)))
    if (there <= 0) return
    g.save()
    g.globalAlpha *= there
    disc(g, look.x, look.y, look.r)
    paint(g, BLUE)
    g.translate(look.x, look.y)
    g.rotate(look.spin - spot.level)
    write(g, blue.letters, -shots.blue / 2, -shots.blue / blue.w / 2, shots.blue / blue.w, PAPER)
    g.restore()
  }

  /* ---------------------------------------------------------------- how it is seen */

  private shot({ w, h, over = 0 }: Size): Shots {
    const near = this.near()
    const size = `${w},${h},${over},${near}`
    if (this.shots?.size === size) return this.shots
    const { i, j } = this.spot?.rider ?? { i: 4, j: 1 }
    const tall = w < h * 1.15
    if (!this.shots) this.cap = w < h ? 0.15 : 0.18
    const all = (Math.hypot(w / 2 + over, h / 2) / BALL) * 1.1
    // With room about it; but the wider the screen the less, or there would be other things in the corners.
    const one = Math.min(clamp(w / 1.85, h / 0.93, h / 0.86), w / (ball.w * this.cap + 0.11))
    // Ten worlds across, or five and five; and on a tall screen as many up and down as there are across a wide one.
    const across = tall ? Math.max(5.3, (8 * H * w) / h / W) : Math.max(10.5, (6.4 * H * w) / h / W)
    const many = w / (across * W)
    const row = j + 2
    // The middle of what is to be read; but no higher than the edge of the universe.
    const low = Math.max((this.cap + UNDER - BALL) / 2, h / one / 2 - 0.5)
    this.shots = { all, one, many, near, blue: Math.min(0.26, (w * 0.8) / all), low, x: tall ? (i - 0.5) * W : (i - 1) * W, y: (tall ? row + 0.5 : row) * H, size }
    const cards = new Map<string, (g: G) => void>()
    SHEETS.forEach(([letter, ground, ink], n) => {
      const line = set(letter)
      const cap = 5.2
      cards.set(tall ? `${i - 3 + (n % 5)},${row + Math.floor(n / 5)}` : `${i - 6 + n},${row}`, (g) => {
        g.fillStyle = ground
        g.fillRect(0, 0, W + 1, H + 1)
        write(g, line.letters, (W - line.w * cap) / 2, (H - cap) / 2, cap, ink)
      })
    })
    if (this.spot) this.stage.cards = cards
    return this.shots
  }

  /** What the clock says, from when the ball is at rest over its name. The nearer, the slower; and by the time there is a wall, as fast as it goes. */
  private clock(s: number): number {
    return TURN * (settle((s - OUT) / (FOR_OUT - 0.05)) - 1) + gather((s - WALL + 0.1) / 1.9) * 1.9
  }
  private pace(s: number): number {
    return (this.clock(s + 0.01) - this.clock(s)) / 0.01
  }

  /** Where the ball is, whichever universe it has got to. */
  private ball(t: number): { x: number; y: number; rider: Rider } {
    let r = this.spot!.rider
    for (;;) {
      const u = this.stage.make(r.i, r.j)
      const track = u.tracks[r.track]
      const age = t - boarded(u, r)
      if (age < track.dur) {
        const p = trackAt(track, age)
        return { x: r.i * W + p.x + 0.5, y: r.j * H + p.y + 0.5, rider: r }
      }
      r = next(this.stage.make, r)
    }
  }
  /** Where the camera would be by now if the ball had been ridden all along. */
  private ridden(t: number): { x: number; y: number } {
    let [x, y, all] = [0, 0, 0]
    for (let n = 0; n < 30; n++) {
      // Half a frame less than it would be if there were no frames.
      const ago = (n + 0.5) * 0.035 - 1 / 120
      const part = Math.exp(-ago / LAG)
      for (let m = 0; m < 5; m++) {
        const p = this.ball(t - ago + (m - 1) * 0.16)
        x += p.x * part
        y += p.y * part
        all += part
      }
    }
    return { x: x / all, y: y / all }
  }

  /** How near the camera is, but for its going in again. */
  private back(s: number, { all, one, many }: Shots): number {
    return Math.exp(lerp(lerp(Math.log(all), Math.log(one), settle((s - OUT) / FOR_OUT)), Math.log(many), settle((s - WALL) / FOR_WALL)))
  }

  /** Where the camera is and what the clock says. */
  private see(s: number, size: Size): { cam: Camera; t: number } {
    const shots = this.shot(size)
    const { one, many, near, low, x, y } = shots
    const t = this.spot!.at + this.clock(s) + this.made
    const b = this.ball(t)
    const out = settle((s - OUT) / FOR_OUT)
    const wall = settle((s - WALL) / FOR_WALL)
    const go = settle((s - this.go) / this.long)
    const k = Math.exp(lerp(Math.log(this.back(s, shots)), Math.log(near), go))
    // Where on the screen the ball is, from the middle: a little high over its name, then where it is on the wall.
    let px = lerp(0, (b.x - x) * many, wall)
    let py = lerp(-low * one * out, (b.y - y) * many, wall)
    if (go > 0) {
      const on = this.ridden(t)
      px = lerp(px, (b.x - on.x) * k, go)
      py = lerp(py, (b.y - on.y) * k, go)
    }
    return { cam: { x: b.x - px / k, y: b.y - py / k, k }, t }
  }

  /** What is coming is got ready behind what is there; and the blue is held until it will be done in time. */
  private prepare(size: Size): void {
    const { stage } = this
    const still = this.s < BACK && !this.set && this.go === IN
    if (this.s < WALL + 1.4 && this.go === IN) {
      const wall = this.see(IN, size)
      const end = this.see(IN + FOR_IN, size)
      const near = !still || stage.ready(beside(end.cam, size), end.t, 24, true).dealt
      const { part, dealt } = stage.ready(beside(wall.cam, size), wall.t, still ? 24 : 4, still)
      const spent = (performance.now() - this.began) / 1000
      if (still && near && dealt) this.set = part > 0.95 || spent > PATIENCE || (!this.calm && part > 0.1 && (spent * (1 - part)) / part < UNSEEN * 0.8)
    } else {
      const { cam, t } = this.see(this.go + this.long, size)
      stage.ready(beside(cam, size), t, 4)
    }
  }

  private draw(size: Size): void {
    const { stage } = this
    const s = this.calm ? STILLS[Math.min(STILLS.length - 1, Math.floor(this.s / 1.5))] : this.s
    const { over = 0 } = size
    const { all, blue: wide } = this.shot(size)
    const view = this.spot && this.see(s, size)
    const k = view?.cam.k ?? all
    const b = view && this.ball(view.t)
    const [px, py] = view && b ? [(b.x - view.cam.x) * k, (b.y - view.cam.y) * k] : [0, 0]
    if (!view || !b || k * BALL > Math.hypot(size.w / 2 + over + Math.abs(px), size.h / 2 + Math.abs(py)) + 2) {
      // The ball is all there is.
      const spin = view ? ((view.t - this.spot!.at) * V) / BALL : 0
      stage.alone((g) => {
        g.fillStyle = BLUE
        g.fillRect(0, 0, size.w + over, size.h)
        if (this.blank) return
        g.translate(size.w / 2 + px, size.h / 2 + py)
        g.rotate(spin)
        write(g, blue.letters, (-wide * k) / 2, (-wide * k) / blue.w / 2, (wide * k) / blue.w, PAPER)
      })
      return
    }
    stage.act!.ring = smooth(((s - this.go) / this.long - 0.12) / 0.4)
    stage.draw(beside(view.cam, size), view.t, view.t, null, b.rider)
  }
}
