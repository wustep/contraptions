import { clamp, easeInOutCubic, lerp } from '../../../../src/core/ease'
import { randomSeed } from '../../../../src/core/seed'
import { Atlas, H, PH, PW, SHORT, W, type RealmId } from './atlas'
import { HOLE, ballsOn, boarded, next, trackAt, type Rider } from './plan'
import type { Camera, Dive, Stage } from './stage'

/**
 * The plane in hand: its clock, the camera over it, and what moves that camera. Drag, scroll or the arrow keys go any
 * way; a ball clicked is ridden; a wormhole clicked is gone through; a double click goes in on a universe, and out again.
 *
 * What stands round it belongs to whoever made it, and is told what it needs to know through the hooks: the page
 * (`main.ts`), which has a bar, a panel, an opening and the music, and the Playground (`../playground/multiverse.ts`),
 * which has its player.
 */

export interface Hooks {
  /** The part of the canvas that is in view, from its top left corner. All of it, unless something stands over the rest. */
  seen?(): { w: number; h: number }
  /** How far above the middle of that a ball being ridden is kept, in pixels. */
  lift?(): number
  /** Asked as a hand comes down on the plane: whether it is not to be moved for now. */
  busy?(e: Event): boolean
  /** A press that was not a drag, before anything is made of it: true if it was for something else. */
  tapped?(): boolean
  /** Come into a universe, on a ball or through a window. */
  entered?(id: RealmId): void
  /** A ride has begun or ended or gone on to the next universe, or the clock has been stopped or started. */
  changed?(): void
}

export type Plane = ReturnType<typeof createPlane>

/** Where the plane opens: the middle of its first deal of worlds, which has one of each. */
export const HOME = { x: (PW / 2) * W, y: (PH / 2) * H }
/** As far off as about two deals of worlds: any further and they are only colours. */
const MANY = 50
const MOST = 260

const KEYS: Record<string, 'left' | 'right' | 'up' | 'down'> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down',
}

/** `calm`: for whoever would rather things kept still, the camera is at once where it would have gone. */
export function createPlane(stage: Stage, calm: boolean, hooks: Hooks = {}) {
  const { canvas } = stage
  let atlas = stage.atlas

  /* ------------------------------------------------------------------ the clock */

  let t = 40
  let clock = 40
  let paused = false
  let speed = 1

  /* ------------------------------------------------------------------ the camera */

  const all = () => ({ w: canvas.clientWidth || innerWidth, h: canvas.clientHeight || innerHeight })
  const size = () => hooks.seen?.() ?? all()
  const least = () => Math.sqrt((all().w * all().h) / (W * H * MANY))
  /** The picture whole; or on a phone two panels of it across, which is as small as they can be looked at. */
  const fitHome = () => (size().w < size().h ? size().w / (2 * W) : Math.min(size().w / (PW * W), size().h / (PH * H)))
  /** Near enough for one universe to fill the screen. */
  const fitOne = () => clamp(Math.min(size().w / (W + 0.8), size().h / (H + 0.8)), 38, 150)
  const rideNear = () => clamp(Math.min(size().w, size().h) / 7.4, 58, 150)

  /** What is in the middle of the view. */
  const cam: Camera = { ...HOME, k: fitHome() }
  /** Cells a second the camera is still drifting at, from a throw. */
  const drift = { x: 0, y: 0 }
  /** The zoom the camera is easing to. */
  let goal: number | null = null

  let rider: Rider | null = null
  /** Universes the ball has been through since it was boarded. */
  let crossed = 0
  let dive: (Dive & { from: Camera; t0: number; dur: number }) | null = null
  /** Going to somewhere: out, over and in again. */
  let flight: { from: Camera; to: Camera; dip: number; t0: number; dur: number } | null = null
  /** Seconds the camera has been catching up with a ball just boarded. */
  let boarding = 0

  const where = (r: Rider, at = t) => {
    const u = stage.make(r.i, r.j)
    const p = trackAt(u.tracks[r.track], at - boarded(u, r))
    return { x: r.i * W + p.x + 0.5, y: r.j * H + p.y + 0.5 }
  }

  function ride(r: Rider | null): void {
    rider = r
    flight = null
    crossed = 0
    boarding = 0
    drift.x = drift.y = 0
    if (r) {
      goal = rideNear()
    }
    hooks.changed?.()
  }

  /** The ball nearest a point of the plane, within `reach` cells; or the nearest that is not back in under `far` universes. */
  function ballNear(x: number, y: number, reach: number, far = 0): Rider | null {
    let best: Rider | null = null
    let nearest = reach
    const i0 = Math.floor((x - reach) / W)
    const i1 = Math.floor((x + reach) / W)
    const j0 = Math.floor((y - reach) / H)
    const j1 = Math.floor((y + reach) / H)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = stage.make(i, j)
      u.tracks.forEach((track, n) => {
        for (const b of ballsOn(track, t)) {
          const p = trackAt(track, b.age)
          const away = Math.hypot(i * W + p.x + 0.5 - x, j * H + p.y + 0.5 - y)
          if (away >= nearest) continue
          // Nor one that is as good as gone.
          if (far && (track.dur - b.age < 2 || atlas.circuit(i, j, track.from?.side ?? null, far - 1))) continue
          nearest = away
          best = { i, j, track: n, n: b.n }
        }
      })
    }
    return best
  }

  /** To a place on the plane, by way of far enough off to see both it and here. */
  function fly(x: number, y: number, k: number): void {
    if (dive) return
    if (rider) ride(null)
    goal = null
    drift.x = drift.y = 0
    if (calm) {
      Object.assign(cam, { x, y, k })
      return
    }
    const far = Math.hypot(x - cam.x, y - cam.y)
    const high = Math.max(least(), Math.min(cam.k, k, Math.min(size().w, size().h) / Math.max(1, far * 1.1)))
    flight = { from: { ...cam }, to: { x, y, k }, dip: Math.log(high / Math.sqrt(cam.k * k)), t0: clock, dur: 1.1 + Math.min(1.3, far * 0.02) }
  }

  function plunge(i: number, j: number, dur: number): void {
    if (dive) return
    const { w, h } = size()
    // Large enough that the window's glass covers the corners, the furthest of them being one that is out of view.
    const grow = Math.max(2, (Math.hypot(2 * all().w - w, 2 * all().h - h) / 2 / (HOLE * cam.k)) * 1.12)
    flight = null
    dive = { i, j, f: 0, grow, from: { ...cam }, t0: clock, dur }
    goal = null
    drift.x = drift.y = 0
  }

  function move(dt: number): void {
    if (rider) {
      // The ball may have gone through a door, or two, since the last frame.
      for (;;) {
        const u = stage.make(rider.i, rider.j)
        const track = u.tracks[rider.track]
        const left = boarded(u, rider) + track.dur - t
        if (!track.to && left < 0.95 && !dive && left > -0.2 && !calm) plunge(rider.i, rider.j, 1.35)
        if (left > 0) break
        const was = where(rider)
        rider = next(stage.make, rider)
        crossed++
        hooks.entered?.(atlas.realm(rider.i, rider.j))
        if (!track.to && !dive) {
          // No dive (motion reduced, or the ball boarded in its mouth): the camera is just there.
          const now = where(rider)
          cam.x += now.x - was.x
          cam.y += now.y - was.y
        }
        hooks.changed?.()
      }
    }
    if (dive) {
      const raw = clamp((clock - dive.t0) / dive.dur)
      const u = stage.make(dive.i, dive.j)
      const hole = u.hole!
      dive.f = easeInOutCubic(raw)
      const hx = dive.i * W + hole.x + 0.5
      const hy = dive.j * H + hole.y + 0.5
      const go = easeInOutCubic(clamp(raw * 1.7))
      cam.x = lerp(dive.from.x, hx, go)
      cam.y = lerp(dive.from.y, hy, go)
      cam.k = dive.from.k * dive.grow ** dive.f
      if (raw >= 1) {
        const [i, j] = hole.to
        const there = stage.make(i, j).hole!
        cam.x = i * W + there.x + 0.5
        cam.y = j * H + there.y + 0.5
        cam.k = dive.from.k
        dive = null
        hooks.entered?.(atlas.realm(i, j))
        boarding = 0.6
        if (rider) goal = rideNear()
        hooks.changed?.()
      }
      return
    }
    if (flight) {
      const raw = clamp((clock - flight.t0) / flight.dur)
      const f = easeInOutCubic(raw)
      const { from, to, dip } = flight
      cam.x = lerp(from.x, to.x, f)
      cam.y = lerp(from.y, to.y, f)
      cam.k = Math.exp(lerp(Math.log(from.k), Math.log(to.k), f) + Math.min(0, dip) * Math.sin(raw * Math.PI) ** 1.4)
      if (raw >= 1) flight = null
      return
    }
    if (rider) {
      boarding += dt
      // A little ahead of the ball, and never so tight that a hop shakes the view.
      let x = 0
      let y = 0
      for (let n = 0; n < 5; n++) {
        const p = where(rider, t + (n - 1) * 0.16)
        x += p.x / 5
        y += p.y / 5
      }
      const pull = 1 - Math.exp(-dt * lerp(1.2, 5.5, clamp(boarding / 2.6)))
      cam.x += (x - cam.x) * pull
      cam.y += (y + (hooks.lift?.() ?? 0) / cam.k - cam.y) * pull
    } else {
      const held = { x: +down.has('right') - +down.has('left'), y: +down.has('down') - +down.has('up') }
      const v = (Math.max(size().w, size().h) / cam.k) * 0.55
      if (held.x || held.y) {
        drift.x += (held.x * v - drift.x) * (1 - Math.exp(-dt * 7))
        drift.y += (held.y * v - drift.y) * (1 - Math.exp(-dt * 7))
      } else {
        const slow = Math.exp(-dt * 3.4)
        drift.x *= slow
        drift.y *= slow
      }
      if (!drag) {
        cam.x += drift.x * dt
        cam.y += drift.y * dt
      }
    }
    if (goal !== null) {
      const f = 1 - Math.exp(-dt * (rider && boarding < 4 ? 1.5 : 5))
      cam.k *= (goal / cam.k) ** f
      if (Math.abs(Math.log(goal / cam.k)) < 0.002) goal = null
    }
  }

  /* ------------------------------------------------------------------ hands */

  const down = new Set<'left' | 'right' | 'up' | 'down'>()
  let drag: { x: number; y: number; moved: number; at: number } | null = null
  const fingers = new Map<number, { x: number; y: number }>()
  let pinch: { d: number; k: number } | null = null

  const toPlane = (x: number, y: number) => ({ x: cam.x + (x - size().w / 2) / cam.k, y: cam.y + (y - size().h / 2) / cam.k })

  /** Zoom by a factor, keeping what is under a point of the screen where it is. */
  function zoom(by: number, x = size().w / 2, y = size().h / 2): void {
    const was = toPlane(x, y)
    cam.k = clamp(cam.k * by, least(), MOST)
    goal = null
    if (rider) return
    const now = toPlane(x, y)
    cam.x += was.x - now.x
    cam.y += was.y - now.y
  }

  /** Whoever has the plane may keep it from being steered; and so does a dive. */
  const busy = (e: Event) => !!hooks.busy?.(e) || !!dive

  canvas.addEventListener('pointerdown', (e) => {
    if (busy(e)) return
    flight = null
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    drift.x = drift.y = 0
    if (fingers.size === 1) drag = { x: e.clientX, y: e.clientY, moved: 0, at: performance.now() }
    else pinch = null
  })
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId)
    if (!f) {
      if (e.pointerType === 'mouse') point(e.clientX, e.clientY)
      return
    }
    const dx = e.clientX - f.x
    const dy = e.clientY - f.y
    f.x = e.clientX
    f.y = e.clientY
    if (dive) return
    if (fingers.size >= 2) {
      const [a, b] = [...fingers.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      if (pinch) zoom(d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2)
      pinch = { d, k: cam.k }
      if (!rider) {
        cam.x -= dx / 2 / cam.k
        cam.y -= dy / 2 / cam.k
      }
      if (drag) drag.moved = 99
      return
    }
    if (!drag) return
    drag.moved += Math.abs(dx) + Math.abs(dy)
    if (drag.moved < 5) return
    if (rider) ride(null)
    canvas.classList.add('held')
    cam.x -= dx / cam.k
    cam.y -= dy / cam.k
    const now = performance.now()
    const dt = Math.max(1, now - drag.at) / 1000
    drag.at = now
    drift.x = lerp(drift.x, -dx / cam.k / dt, 0.35)
    drift.y = lerp(drift.y, -dy / cam.k / dt, 0.35)
  })
  const up = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId)) return
    pinch = null
    canvas.classList.remove('held')
    if (drag && drag.moved < 5 && e.type === 'pointerup') tap(e.clientX, e.clientY)
    if (drag && performance.now() - drag.at > 90) drift.x = drift.y = 0
    drag = null
    const cap = 60
    drift.x = clamp(drift.x, -cap, cap)
    drift.y = clamp(drift.y, -cap, cap)
  }
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  /** The wormhole under a point of the plane, if there is one. */
  function holeAt(x: number, y: number): [number, number] | null {
    const i = Math.floor(x / W)
    const j = Math.floor(y / H)
    const { hole } = stage.make(i, j)
    return hole && Math.hypot(i * W + hole.x + 0.5 - x, j * H + hole.y + 0.5 - y) < HOLE + 0.1 ? [i, j] : null
  }
  function tap(sx: number, sy: number): void {
    if (hooks.tapped?.()) return
    const { x, y } = toPlane(sx, sy)
    const hole = holeAt(x, y)
    if (hole) {
      if (rider) ride(null)
      plunge(...hole, calm ? 0.01 : 1.5)
      return
    }
    const near = ballNear(x, y, Math.max(0.55, 24 / cam.k))
    if (near) ride(near)
  }
  function point(sx: number, sy: number): void {
    if (cam.k < 16) return
    const { x, y } = toPlane(sx, sy)
    canvas.classList.toggle('over', !!holeAt(x, y) || !!ballNear(x, y, 0.4))
  }

  canvas.addEventListener('dblclick', (e) => {
    // In on a place; or, from as near as one universe, back out to the wall.
    const { x, y } = toPlane(e.clientX, e.clientY)
    if (dive || rider || holeAt(x, y) || ballNear(x, y, Math.max(0.55, 24 / cam.k))) return
    const out = cam.k > fitOne() * 0.9
    fly(out ? cam.x : (Math.floor(x / W) + 0.5) * W, out ? cam.y : (Math.floor(y / H) + 0.5) * H, out ? fitHome() : fitOne())
  })
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault()
    if (busy(e)) return
    flight = null
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? size().h : 1
    if (e.ctrlKey || e.metaKey) {
      zoom(Math.exp(-clamp(e.deltaY * unit, -60, 60) * 0.011), e.clientX, e.clientY)
      return
    }
    if (rider) ride(null)
    goal = null
    drift.x = drift.y = 0
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX
    const dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY
    cam.x += (dx * unit) / cam.k
    cam.y += (dy * unit) / cam.k
  }, { passive: false })

  /** A key that goes some way: true if it was one. */
  function steer(e: KeyboardEvent): boolean {
    const way = KEYS[e.key]
    if (!way) return false
    e.preventDefault()
    flight = null
    if (rider) ride(null)
    down.add(way)
    return true
  }
  const lifted = (e: KeyboardEvent) => {
    const way = KEYS[e.key]
    if (way) down.delete(way)
  }
  const blurred = () => down.clear()
  addEventListener('keyup', lifted)
  addEventListener('blur', blurred)

  /* ------------------------------------------------------------------ commands */

  function rideNearest(): void {
    if (rider) return ride(null)
    // One with no end in sight if there is one, and one that would soon be back only if there is no other.
    ride(ballNear(cam.x, cam.y, 9, 240) ?? ballNear(cam.x, cam.y, 9, SHORT) ?? ballNear(cam.x, cam.y, 9))
  }
  function whole(): void {
    // Out to the wall of pictures, or back in from it.
    if (rider) ride(null)
    flight = null
    goal = cam.k > fitHome() * 1.3 ? fitHome() : rideNear()
  }
  function home(): void {
    fly(HOME.x, HOME.y, fitHome())
  }
  /** Another plane, or the same one with every universe of one realm (`pin`). */
  function open(seed: string, pin: RealmId | null = atlas.pin): void {
    ride(null)
    dive = null
    atlas = new Atlas(seed, pin)
    stage.open(atlas)
    // The lights go down between one and the next.
    canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 0 : 700, easing: 'ease-out' })
  }
  function another(seed = randomSeed()): void {
    open(seed)
    Object.assign(cam, HOME, { k: fitHome() })
    goal = null
  }
  /** The nearest universe of a realm, from as far off as `r` of them; and to it, if it is not this one. */
  function nearest(id: RealmId, r = 0): [number, number] | null {
    const ci = Math.floor(cam.x / W)
    const cj = Math.floor(cam.y / H)
    for (; r < 24; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) === r && atlas.realm(ci + i, cj + j) === id) return [ci + i, cj + j]
    }
    return null
  }
  function visit(id: RealmId): void {
    const to = nearest(id, 1)
    if (to) fly((to[0] + 0.5) * W, (to[1] + 0.5) * H, fitOne())
  }
  function pause(): void {
    paused = !paused
    hooks.changed?.()
  }
  function nearer(by: number): void {
    flight = null
    goal = clamp((goal ?? cam.k) * by, least(), MOST)
  }

  /** The keys for all of that, by `KeyboardEvent.key` in lower case. */
  const commands: Record<string, () => void> = {
    r: rideNearest,
    z: whole,
    h: home,
    n: () => another(),
    ' ': pause,
    '=': () => nearer(1.4),
    '+': () => nearer(1.4),
    '-': () => nearer(1 / 1.4),
  }

  return {
    stage, cam, size, steer, commands, fitHome, fitOne, rideNear,
    ride, rideNearest, ballNear, where, fly, plunge, home, open, another, nearest, visit, pause, nearer,

    /** The universe in the middle of the view, or the one the ball is in. */
    here: (): [number, number] => (rider ? [rider.i, rider.j] : [Math.floor(cam.x / W), Math.floor(cam.y / H)]),
    /** The name of the machine the ball being ridden is in, while it is in one. */
    machine(): string | undefined {
      if (!rider) return undefined
      const u = stage.make(rider.i, rider.j)
      return trackAt(u.tracks[rider.track], t - boarded(u, rider)).placed?.c.name
    },
    /** Straight to a view, with nothing carried over from the one before. */
    look(to: Partial<Camera>): void {
      goal = null
      Object.assign(cam, to)
    },
    /** Take up a ride somebody else has been giving for some time: there is nothing to catch up with. */
    board(r: Rider | null, at: Camera): void {
      ride(r)
      Object.assign(cam, at)
      boarding = 4
      goal = null
    },
    /** `dt` seconds later: the clock, and then the camera. */
    step(dt: number): void {
      if (!paused) t += dt * speed
      clock += dt
      move(dt)
    },
    /** What the camera is over. The canvas is drawn about its own middle, which is not that of the view if part of it is covered. */
    draw(): void {
      const { w, h } = all()
      const view = size()
      const x = (w - view.w) / 2 / cam.k
      const y = (h - view.h) / 2 / cam.k
      stage.draw(x || y ? { x: cam.x + x, y: cam.y + y, k: cam.k } : cam, t, clock, dive, rider)
    },
    /** Near enough for `n` universes across, and as many down. */
    fitOf: (n: number) => Math.min(size().w / (W * n), size().h / (H * n)),
    /** The nearest zoom to one asked for that there is. */
    within: (k: number) => clamp(k, least(), MOST),
    /** Let go of the page. (What the canvas was listening for goes with it.) */
    close(): void {
      removeEventListener('keyup', lifted)
      removeEventListener('blur', blurred)
      stage.close()
    },

    get atlas() { return atlas },
    get rider() { return rider },
    get crossed() { return crossed },
    get dive() { return dive },
    /** Between two places: what is passed over on the way has not been looked at. */
    get going() { return !!flight || !!dive },
    get t() { return t },
    set t(v: number) { t = v },
    get clock() { return clock },
    set clock(v: number) { clock = v },
    get paused() { return paused },
    get speed() { return speed },
    set speed(v: number) { speed = v },
  }
}
