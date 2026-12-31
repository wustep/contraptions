import { saveWebm } from '../../../../src/core/capture'
import { FPS } from '../../../../src/core/constants'
import { clamp, easeInOutCubic, lerp } from '../../../../src/core/ease'
import { framed, whole } from '../../../../src/core/room'
import { el } from '../../../../src/ui/shell'
import { Atlas, H, W, type RealmId } from '../multiverse/atlas'
import { HOLE, boarded, next, trackAt, type Rider, type Track } from '../multiverse/plan'
import { Stage, type Camera, type Dive } from '../multiverse/stage'
import { density } from './tile'

/**
 * One world run by itself: a plane with every universe of it that world's own, and the camera on one ball as it goes
 * from each of them into the next. It is the Multiverse's own stage (`../multiverse/stage.ts`).
 *
 * As a shelf of machines is, it is a run of maps, and where everything is in it is a matter of the time and nothing
 * else: so it can be wound on and back, and looked at still.
 */
export interface World {
  open(realm: RealmId | null, seed: string): void
  frame(t: number): void
  /** The map the ball is in at a time; when it comes into one, and how long it is in it. */
  indexAt(t: number): number
  begin(i: number): number
  journey(i: number): number
  /** The machine the ball is in, or the name of the map while it is between them. */
  called(t: number): string
  /** All of the map, or near to with the ball. */
  setOverview(on: boolean): void
  still(scale: number, t: number): Promise<HTMLCanvasElement | null>
  size(scale: number): [number, number]
  /** One map from its first to its last, as a video of what is on the screen. */
  record(filename: string, i: number, progress: (done: number) => void): Promise<void>
  destroy(): void
}

/** Seconds of a dive through a wormhole before the ball is through it, and after; and to get back to it from there. */
const INTO = 0.95
const OUT = 0.4
const CATCH = 0.7
/** Seconds the camera takes from one whole map to the next, a little of it before the ball is there. */
const PAN = 1.1
const EARLY = 0.35
/** Milliseconds a file waits, at the most, for the last of what is in it to be painted. */
const PATIENCE = 4000
/** Milliseconds a view of it that stands still is painted for, from when the last of it has come: every plate has by then been painted as it is now. */
const DONE = 1500

/** The ball in one map: which it is, and when, by the clock, it comes in. */
interface Leg {
  rider: Rider
  begin: number
  track: Track
}

export function createWorld(host: HTMLElement): World {
  const canvas = el('canvas', { class: 'whole', role: 'img' })
  canvas.hidden = true
  host.append(canvas)
  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  /** It is made for the first world that is run, and kept for the next: whoever paints for it is then ready. */
  let stage: Stage | null = null
  /** The way it goes, as far as it has been asked for; there is none while no world is run, and each has its own. */
  let legs: Leg[] = []
  /** What the plane's own clock says when the first of them begins. */
  let zero = 0
  /** How far out the camera is: 0 is with the ball, 1 is all of the map. It goes from one to the other in its own time. */
  let out = 0
  let far = 0
  let last = 0
  let filing = false
  /** What was last asked for, and when that last changed or something more of it came. */
  let asked = ''
  let since = 0

  /* ------------------------------------------------------------------ the way it goes */

  function leg(i: number): Leg {
    while (legs.length <= i) {
      const { rider, begin, track } = legs[legs.length - 1]
      const on = next(stage!.make, rider)
      legs.push({ rider: on, begin: begin + track.dur, track: stage!.make(on.i, on.j).tracks[on.track] })
    }
    return legs[i]
  }
  const begin = (i: number) => leg(i).begin
  const end = (i: number) => leg(i).begin + leg(i).track.dur
  function indexAt(t: number): number {
    let i = 0
    while (t >= end(i)) i++
    return i
  }
  /** Whether it goes out of a map by the wormhole. */
  const holed = (i: number) => i >= 0 && !leg(i).track.to

  const where = (i: number, t: number) => {
    const { rider: { i: a, j: b }, begin: from, track } = leg(i)
    const { x, y } = trackAt(track, t - from)
    return { x: a * W + x + 0.5, y: b * H + y + 0.5 }
  }
  /** Where the ball is, about the time it is in map `i`: but only as far as it can be followed, and not through a wormhole. */
  function about(i: number, t: number): { x: number; y: number } {
    while (t >= end(i)) {
      if (holed(i)) return where(i, end(i))
      i++
    }
    while (i > 0 && t < begin(i)) {
      if (holed(i - 1)) return where(i, begin(i))
      i--
    }
    return where(i, t)
  }
  const middle = (i: number) => ({ x: (leg(i).rider.i + 0.5) * W, y: (leg(i).rider.j + 0.5) * H })
  const mouth = (i: number) => {
    const { i: a, j: b } = leg(i).rider
    const { x, y } = stage!.make(a, b).hole!
    return { x: a * W + x + 0.5, y: b * H + y + 0.5 }
  }

  /* ------------------------------------------------------------------ the camera */

  /** What the canvas has of the stage, and how much of that is clear of the player. */
  const seen = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    return { w, h, clear: (filing ? whole : framed)(w, h).w }
  }

  /** Where it stands in map `i`, were there no wormholes. */
  function stand(i: number, t: number): Camera {
    const { h, clear } = seen()
    // A little ahead of the ball, and over long enough that a hop does not shake the view.
    const near = { x: 0, y: 0, k: clamp(Math.min(clear, h) / 6, 58, 150) }
    let sum = 0
    for (let n = -6; n <= 10; n++) {
      const much = 1 + Math.cos(((n - 2) / 9) * Math.PI)
      const p = about(i, t + n * 0.09)
      near.x += p.x * much
      near.y += p.y * much
      sum += much
    }
    near.x /= sum
    near.y /= sum
    if (!far) return near
    // From the middle of one map to that of the next, round about when the ball is at the door between them.
    let { x, y } = middle(i)
    if (!calm.matches) {
      const over = (from: number, to: number, at: number) => {
        const f = easeInOutCubic(clamp((t - at + EARLY) / PAN))
        const [a, b] = [middle(from), middle(to)]
        x = lerp(a.x, b.x, f)
        y = lerp(a.y, b.y, f)
      }
      if (t > end(i) - EARLY && !holed(i)) over(i, i + 1, end(i))
      else if (i && t < begin(i) + PAN - EARLY && !holed(i - 1)) over(i - 1, i, begin(i))
    }
    const k = Math.min(clear / (W + 0.8), h / (H + 0.8))
    return { x: lerp(near.x, x, far), y: lerp(near.y, y, far), k: near.k ** (1 - far) * k ** far }
  }

  function view(t: number): { cam: Camera; dive: Dive | null } {
    const i = indexAt(t)
    const plain = { cam: stand(i, t), dive: null }
    if (calm.matches) return plain
    const n = holed(i) && t >= end(i) - INTO ? i : holed(i - 1) && t < begin(i) + OUT + CATCH ? i - 1 : null
    if (n === null) return plain
    const through = (t - end(n) + INTO) / (INTO + OUT)
    if (through >= 1) {
      const from = mouth(n + 1)
      const f = easeInOutCubic(clamp((t - end(n) - OUT) / CATCH))
      return { cam: { ...plain.cam, x: lerp(from.x, plain.cam.x, f), y: lerp(from.y, plain.cam.y, f) }, dive: null }
    }
    // In on the window until its glass covers the corners, the furthest of them being one that is under the player.
    const from = stand(n, end(n) - INTO)
    const to = mouth(n)
    const { w, h, clear } = seen()
    const grow = Math.max(2, (Math.hypot(2 * w - clear, h) / 2 / (HOLE * from.k)) * 1.12)
    const f = easeInOutCubic(through)
    const go = easeInOutCubic(clamp(through * 1.7))
    const { i: a, j: b } = leg(n).rider
    return { cam: { x: lerp(from.x, to.x, go), y: lerp(from.y, to.y, go), k: from.k * grow ** f }, dive: { i: a, j: b, f, grow } }
  }

  /** What there is at a time, on a stage that is `times` the size of this one. */
  function draw(on: Stage, t: number, times = 1): void {
    const { cam, dive } = view(t)
    const { w, clear } = seen()
    // It is drawn about the middle of the canvas, which is not that of what is clear.
    on.draw({ x: cam.x + (w - clear) / 2 / cam.k, y: cam.y, k: cam.k * times }, zero + t, zero + t, dive, leg(indexAt(t)).rider)
  }

  const size = (scale: number): [number, number] => {
    const { w, h } = seen()
    const k = density(scale, w, h)
    return [Math.round(w * k), Math.round(h * k)]
  }
  const turn = () => new Promise<void>((go) => requestAnimationFrame(() => go()))

  return {
    open(realm, seed) {
      canvas.hidden = !realm
      if (!realm) {
        if (!legs.length) return
        legs = []
        stage!.open(stage!.atlas)
        canvas.width = canvas.height = 0
        return
      }
      const atlas = new Atlas(seed, realm)
      if (stage) stage.open(atlas)
      else stage = new Stage(canvas, atlas)
      // The ball that comes to the great work of the first map. No way comes round again in fewer than two dozen.
      const u = stage.make(0, 0)
      const track = Math.max(0, u.tracks.findIndex((t) => u.stands.some((s) => s.placed.c.big && s.track === t)))
      const rider: Rider = { i: 0, j: 0, track, n: 20 }
      zero = boarded(u, rider)
      asked = ''
      legs = [{ rider, begin: 0, track: u.tracks[track] }]
      far = out
      canvas.setAttribute('aria-label', 'One world of the Multiverse, and a ball on its way through it')
    },
    frame(t) {
      if (!stage || !legs.length) return
      const now = performance.now()
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      far = calm.matches || Math.abs(out - far) < 0.002 ? out : far + (out - far) * (1 - Math.exp(-dt * 6))
      // Paused, there is a time when all of it is there and nothing moves.
      const { w, h, clear } = seen()
      const ask = [t, far, w, h, clear, window.devicePixelRatio].join()
      if (ask !== asked || stage.rough || stage.waiting) [asked, since] = [ask, now]
      if (now - since < DONE) draw(stage, t)
    },
    indexAt,
    begin,
    journey: (i) => leg(i).track.dur,
    called(t) {
      const { rider: { i, j }, begin: from, track } = leg(indexAt(t))
      return trackAt(track, t - from).placed?.c.name ?? stage!.make(i, j).name
    },
    setOverview: (on) => void (out = on ? 1 : 0),
    size,
    async still(scale, t) {
      const mine = legs
      if (!stage || !mine.length) return null
      // Another stage of the size of the file, that nobody sees: it takes as long as it takes, and this one goes on.
      const { w, h } = seen()
      const times = density(scale, w, h) / density()
      const file = el('canvas')
      file.style.width = `${w * times}px`
      file.style.height = `${h * times}px`
      const wings = el('div', { class: 'wings', 'aria-hidden': 'true' }, [file])
      host.append(wings)
      const other = new Stage(file, stage.atlas)
      other.exact = true
      try {
        const from = performance.now()
        do {
          await turn()
          if (legs !== mine) return null
          filing = true
          draw(other, t, times)
          filing = false
        } while (other.rough && performance.now() - from < PATIENCE)
        return file
      } finally {
        filing = false
        other.close()
        wings.remove()
      }
    },
    async record(filename, i, progress) {
      if (!stage || !legs.length) return
      const on = stage
      filing = on.exact = true
      far = out
      try {
        const from = performance.now()
        do {
          draw(on, begin(i))
          await turn()
        } while (on.rough && performance.now() - from < PATIENCE)
        await saveWebm(canvas, filename, Math.round(leg(i).track.dur * FPS), (n) => draw(on, begin(i) + n / FPS), progress)
      } finally {
        filing = on.exact = false
        asked = ''
      }
    },
    destroy() {
      stage?.close()
      stage = null
      legs = []
      canvas.remove()
    },
  }
}
