import '../../../../src/ui/styles.css'
import './style.css'
import { downloadBlob } from '../../../../src/core/capture'
import { clamp, easeInOutCubic, lerp } from '../../../../src/core/ease'
import { framed } from '../../../../src/core/room'
import { randomSeed } from '../../../../src/core/seed'
import { createListbox } from '../../../../src/ui/listbox'
import { registerMode } from '../../../../src/ui/mode-host'
import { modeFromPath } from '../../../../src/ui/mode-path'
import { createPlayOver } from '../../../../src/ui/play-over'
import { act, acts, chips, createPlayer, mark, remark, said, seedRow, setting, speeds } from '../../../../src/ui/player'
import { ICON, el, type Shell } from '../../../../src/ui/shell'
import { EXPORT_SCALES, loadView, saveView } from '../../../../src/ui/view'
import { Atlas, EVERY, H, PH, PW, SHORT, W, type RealmId } from './atlas'
import { ctxOf } from './kit'
import { HOLE, boarded, ballsOn, next, trackAt, type Rider } from './plan'
import { CALLED, REALMS } from './realms'
import { Opening, beside, type Left } from './opening'
import { Sound } from './sound'
import { Stage, type Camera, type Dive } from './stage'
import { density, still } from './still'

/**
 * Blue Ball Multiverse: a plane of universes with no edge, and one blue ball after another going through them.
 *
 * It opens on its name (`opening.ts`), which ends on a ball. Drag, scroll or the arrow keys go any way you like, for as
 * long as you like; a ball clicked is ridden; a wormhole clicked is gone through; a world picked from the card is flown
 * to. Leave it alone and there is nothing on the screen but the wall. The seed and the place are in the URL, so anywhere
 * is a link; but refresh the page and it opens on its name again.
 *
 * The bar and the card are the ones that every mode has (`src/ui/shell.ts`, `src/ui/player.ts`). The title is the world
 * that you are in, and the way to another; beside it is the ball, which is ridden or let go of with a press; in the row
 * are home, the sound, how near it is, and another multiverse; and behind the last button the seed, the speed, and a
 * picture to save.
 *
 * It goes with its music (`sound.ts`). Where the browser wants a press for that, it waits for one before it begins, and
 * again wherever the music is stopped.
 *
 *   ?seed=<seed>  the plane      ?at=<x>,<y>,<k>  where the camera is, in cells, and how near
 *   ?realm=<id>   every universe of one realm, to look at its set   ?bare=1  no chrome
 */

const HOME = { x: (PW / 2) * W, y: (PH / 2) * H }
/** Whether the address is this mode's: while another is on its way in, it is that one's already. */
const mine = () => modeFromPath(location.pathname) === 'multiverse'

/** One visit. The chrome is already up; this fills the stage and the card, and the return stops it. */
export function start(shell: Shell): () => void {
  const root = document.getElementById('stage')!
  let alive = true
  /** Takes off every listener that is not on something of this visit's own. */
  const gone = new AbortController()
  const { signal } = gone

const params = new URLSearchParams(location.search)
const pinned = EVERY.find((id) => id === params.get('realm')) ?? null
const bare = params.get('bare') === '1'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const canvas = el('canvas', { id: 'plane', class: 'whole', role: 'img', 'aria-label': 'An endless wall of small painted universes, with blue balls travelling through them' })
// The mode before may have left its paper on it.
root.style.removeProperty('--paper')
root.append(canvas)
let atlas = new Atlas(params.get('seed') || (params.has('at') ? 'multiverse' : randomSeed()), pinned)
const stage = new Stage(canvas, atlas)

/* ------------------------------------------------------------------ the clock */

/** What the balls and the machines go by, which stands still while it is paused; the weather, which never does; and the camera, which is a hand's, whatever speed the rest goes at. */
let t = 40
let air = 40
let clock = 40
let paused = false
let speed = 1

/* ------------------------------------------------------------------ the camera */

/** The plane runs on under the card, where that is over it, and everything is framed in what is clear of it. */
const size = () => {
  const [w, h] = [canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight]
  const clear = framed(w, h).w
  return { w: clear, h, over: w - clear }
}
/** As far off as about two deals of worlds: any further and they are only colours. */
const MANY = 50
const LEAST = () => Math.min(fitHome(), Math.sqrt(((size().w + size().over) * size().h) / (W * H * MANY)))
const MOST = 260
/** The picture whole; or on a phone two panels of it across, which is as small as they can be looked at. */
const fitHome = () => (size().w < size().h ? size().w / (2 * W) : Math.min(size().w / (PW * W), size().h / (PH * H)))
const rideNear = () => clamp(Math.min(size().w, size().h) / 7.4, 58, 150)

const cam: Camera = { ...HOME, k: fitHome() }
/** Cells a second the camera is still drifting at, from a throw. */
const drift = { x: 0, y: 0 }
/** The zoom the camera is easing to. */
let goal: number | null = null

let rider: Rider | null = null
/** Universes the ball has been through since it was boarded. */
let crossed = 0
let dive: (Dive & { from: Camera; s: number; dur: number }) | null = null
/** Going to somewhere: out, over and in again. */
let flight: { from: Camera; to: Camera; dip: number; t0: number; dur: number } | null = null
/** Seconds the camera has been catching up with a ball just boarded. */
let boarding = 0

const where = (r: Rider, at: number) => {
  const u = stage.make(r.i, r.j)
  const p = trackAt(u.tracks[r.track], at - boarded(u, r))
  return { x: r.i * W + p.x + 0.5, y: r.j * H + p.y + 0.5 }
}
/** The same for a time to come, through whatever doors there are on the way to it; but as far as a wormhole and no further. */
function ahead(r: Rider, at: number): { x: number; y: number } {
  for (;;) {
    const u = stage.make(r.i, r.j)
    const track = u.tracks[r.track]
    if (!track.to || at - boarded(u, r) < track.dur) return where(r, at)
    r = next(stage.make, r)
  }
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
  sync()
}
/** The ball nearest a point of the plane, within `reach` cells; or the nearest that is not back in under `far` universes. */
function ballNear(x: number, y: number, reach: number, far = 0): Rider | null {
  let best: Rider | null = null
  let least = reach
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
        if (away >= least) continue
        // Nor one that is as good as gone.
        if (far && (track.dur - b.age < 2 || atlas.circuit(i, j, track.from?.side ?? null, far - 1))) continue
        least = away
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
  const high = Math.max(LEAST(), Math.min(cam.k, k, Math.min(size().w, size().h) / Math.max(1, far * 1.1)))
  flight = { from: { ...cam }, to: { x, y, k }, dip: Math.log(high / Math.sqrt(cam.k * k)), t0: clock, dur: 1.1 + Math.min(1.3, far * 0.02) }
}

function plunge(i: number, j: number, dur: number): void {
  if (dive) return
  const { w, h, over } = size()
  // Large enough that the window's glass covers the corners, the furthest of them being one that is under the card.
  const grow = Math.max(2, (Math.hypot(w / 2 + over, h / 2) / (HOLE * cam.k)) * 1.12)
  flight = null
  dive = { i, j, f: 0, grow, from: { ...cam }, s: 0, dur }
  goal = null
  drift.x = drift.y = 0
}

/** The next of it, `dt` seconds on. `going` is whether the balls are. */
function move(dt: number, going: boolean): void {
  if (rider) {
    // The ball may have gone through a door, or two, since the last frame.
    for (;;) {
      const u = stage.make(rider.i, rider.j)
      const track = u.tracks[rider.track]
      const left = (boarded(u, rider) + track.dur - t) / speed
      if (!track.to && left < 0.95 && !dive && left > -0.2 && going && !calm) plunge(rider.i, rider.j, 1.35)
      if (left > 0) break
      const was = where(rider, t)
      rider = next(stage.make, rider)
      crossed++
      remember(atlas.realm(rider.i, rider.j))
      if (!track.to && !dive) {
        // No dive (motion reduced, or the ball boarded in its mouth): the camera is just there.
        const now = where(rider, t)
        cam.x += now.x - was.x
        cam.y += now.y - was.y
      }
      sync()
    }
  }
  if (dive) {
    // With a ball, it waits for that.
    if (going || !rider) dive.s += dt
    const raw = clamp(dive.s / dive.dur)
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
      remember(atlas.realm(i, j))
      boarding = 0.6
      if (rider) goal = rideNear()
      sync()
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
      const p = ahead(rider, t + (n - 1) * 0.16 * speed)
      x += p.x / 5
      y += p.y / 5
    }
    const pull = 1 - Math.exp(-dt * lerp(1.2, 5.5, clamp(boarding / 2.6)))
    cam.x += (x - cam.x) * pull
    cam.y += (y - cam.y) * pull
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
  cam.k = clamp(cam.k * by, LEAST(), MOST)
  goal = null
  if (rider) return
  const now = toPlane(x, y)
  cam.x += was.x - now.x
  cam.y += was.y - now.y
}

/**
 * The opening, while it is on. Whether there is to be one is settled in the page's head, before anything is painted, and
 * for whoever comes in from another mode here, by the same rule: but that is an arrival, and never a refresh.
 */
const opens = !params.has('realm') && (document.documentElement.classList.contains('opening') || !params.has('at'))
document.documentElement.classList.toggle('opening', opens)
let opening = opens ? new Opening(stage, rideNear, calm) : null
/** The opening and a dive are not to be steered. A hand on the controls has the opening come to its end, which is a ride. */
const busy = () => {
  opening?.hurry()
  return !!opening || !!dive
}

canvas.addEventListener('pointerdown', (e) => {
  if (busy()) return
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
  // It is a way of going about here, and so a movement like any other.
  shell.wake()
  // One that is still running on from the page before is no hand on it.
  if (opening && opening.s < 1) return
  if (busy()) return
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

const KEYS: Record<string, 'left' | 'right' | 'up' | 'down'> = {
  arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down', a: 'left', d: 'right', w: 'up', s: 'down',
}
/** Keys that are on their way somewhere else, or the chrome's own (`shell.ts`). The opening does not take them for a hand on it. */
const PASSING = new Set(['tab', 'shift', 'capslock', 'f', '`'])
/** And what goes on for as long as it is held. Anything else is done once. */
const STEADY = new Set(['+', '=', '-'])
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target instanceof HTMLInputElement) return
  const key = e.key.toLowerCase()
  const waits = !over.node.hidden
  if (key === ' ' || key === 'enter') {
    // On a button they are for that, and on a link Enter is. Anywhere else they are the press that it waits for. Held down
    // they are one press, or that would hurry on, or pause, what it has just started.
    const on = e.target instanceof Element && e.target.closest('button, a')
    if (on && (key === 'enter' || on instanceof HTMLButtonElement)) return
    if (waits || e.repeat) {
      e.preventDefault()
      if (!e.repeat) sound.press()
      return
    }
  }
  if (opening) {
    // Any key has it come to its end, but for the one that brings the card out, and those that are on it while it is; and
    // for M, which has it go on without its music where that is what it stands still for. Under the button, before it has
    // begun, there is no end to come to.
    const own = key === 'm' || key === 'p' || key === 'o' || (key in COMMANDS && (cardOut() || (key === ' ' && paused)))
    if (!own) return waits || PASSING.has(key) ? undefined : opening.hurry()
  }
  const way = KEYS[key]
  if (way) {
    e.preventDefault()
    flight = null
    if (rider) ride(null)
    down.add(way)
    return
  }
  const does = COMMANDS[key]
  if (!does) return
  e.preventDefault()
  if (!e.repeat || STEADY.has(key)) does()
}, { signal })
addEventListener('keyup', (e) => {
  const way = KEYS[e.key.toLowerCase()]
  if (way) down.delete(way)
}, { signal })
addEventListener('blur', () => down.clear(), { signal })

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
function another(seed = randomSeed()): void {
  ride(null)
  dive = null
  atlas = new Atlas(seed, pinned)
  stage.open(atlas)
  Object.assign(cam, HOME, { k: fitHome() })
  goal = null
  sync()
  // The lights go down between one and the next.
  canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 0 : 700, easing: 'ease-out' })
}
/** To where an address says, if it says: where the camera is, and how near. */
function place(at: string | null): boolean {
  const asked = at?.split(',').map(Number)
  if (asked?.length !== 3 || !asked.every(Number.isFinite)) return false
  Object.assign(cam, { x: asked[0], y: asked[1], k: clamp(asked[2], LEAST(), MOST) })
  return true
}
/** To the nearest universe of a realm but this one. */
function visit(id: RealmId): void {
  const ci = Math.floor(cam.x / W)
  const cj = Math.floor(cam.y / H)
  for (let r = 1; r < 24; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r || atlas.realm(ci + i, cj + j) !== id) continue
    fly((ci + i + 0.5) * W, (cj + j + 0.5) * H, fitOne())
    return
  }
}
/** Near enough for one universe to fill the screen. */
const fitOne = () => clamp(Math.min(size().w / (W + 0.8), size().h / (H + 0.8)), 38, 150)

function pause(): void {
  paused = !paused
  sound.hold(paused)
  sync()
}
function nearer(by: number): void {
  flight = null
  goal = clamp((goal ?? cam.k) * by, LEAST(), MOST)
}
/** The play button, and the space bar: what it stands still for is the music as often as it is a pause. */
function press(): void {
  if (sound.auto.phase === 'held') sound.press()
  else pause()
}
function setSpeed(next: number): void {
  speed = stage.speed = next
  sync()
}
const sound = new Sound(() => {
  if (alive) sync()
}, () => {
  if (paused) pause()
  if (!sound.sounds) hear()
})
function hear(): void {
  sound.toggle()
  sync()
}
/** The one press it wants, where the music does not start or go on by itself. */
const over = createPlayOver(() => sound.press())
// And where that is on its way and slow to come, a word for why the picture stands still, and the way on without it.
const words = el('span')
const without = el('button', { type: 'button', title: 'Go on without the music (M)' }, ['Go on without it'])
without.addEventListener('click', hear)
const note = el('div', { class: 'stage-note', role: 'status' }, [words, without])
note.hidden = true
root.append(over.node, note)
// Bare, there is no button either, and nothing waits for it: the first press of anything brings the music in. Of anything
// that the browser counts as one, that is: in Firefox an arrow key is none.
if (bare) for (const type of ['click', 'keydown'] as const) addEventListener(type, () => {
  if (sound.auto.phase === 'held' && navigator.userActivation?.isActive !== false) sound.press()
}, { capture: true, signal })

/** Whether the card can be seen. */
const cardOut = () => !shell.hidden() && !document.body.classList.contains('bare')
/** What takes you somewhere, by the card: an opening that is still on is left there and then, and its set struck. */
const steer = (go: () => void) => () => {
  if (opening) {
    const left = opening.left(size())
    if (!left) return
    opened(left)
    stage.strike()
  }
  go()
}

/** By key; and those that are on the card as well do the same from there. */
const COMMANDS: Record<string, () => void> = {
  // The opening has a ball already, and the way to it is through that: to its end, or, under the button, to its beginning.
  r: () => (!opening ? rideNearest() : over.node.hidden ? opening.hurry() : sound.press()),
  z: steer(whole),
  h: steer(home),
  n: steer(() => another()),
  m: hear,
  p: shell.toggle,
  o: shell.toggle,
  ' ': press,
  escape: () => (cardOut() ? shell.toggle() : ride(null)),
  '=': steer(() => nearer(1.4)),
  '+': steer(() => nearer(1.4)),
  '-': steer(() => nearer(1 / 1.4)),
}

/* ------------------------------------------------------------------ the card */

const ui = createPlayer(shell, { play: press, key: 'space' })

/** Worlds that have been looked at from near by, or ridden through. */
const seen = new Set<RealmId>()
try {
  for (const id of JSON.parse(localStorage.getItem('multiverse:seen') ?? '[]')) if (EVERY.includes(id)) seen.add(id)
} catch {
  // Nowhere to have written it.
}
// What is on is the world that you are in, and the list is the way to another: all of them as they hang at home, live, and
// in full colour once you have been there.
const tiles = EVERY.map((id) => ({ id, picture: el('canvas') }))
const count = el('span')
/** The world that the list is at. */
let placed: string = EVERY[0]
const places = createListbox({
  label: 'World',
  value: placed,
  cols: PW,
  // The one that you are in can be picked as well: there is another of it somewhere.
  again: true,
  items: tiles.map(({ id, picture }) => ({ value: id, label: CALLED[id], note: REALMS[id].school, picture, group: count })),
  onChange: (id) => {
    placed = id
    steer(() => visit(id as RealmId))()
  },
})
ui.title.append(pinned ? CALLED[pinned] : places.node)
/** Over the pictures, how many of them you have been to; and on them, which. */
function tally(): void {
  count.textContent = `${seen.size} of ${EVERY.length} seen`
  for (const { id, picture } of tiles) picture.classList.toggle('unseen', !seen.has(id))
}
tally()
function remember(id: RealmId): void {
  if (seen.has(id)) return
  seen.add(id)
  tally()
  try {
    localStorage.setItem('multiverse:seen', JSON.stringify([...seen]))
  } catch {
    // Then it is only for now.
  }
}

// Beside it, the ball, which is how you get on one.
const ball = el('canvas', { 'aria-hidden': 'true' })
const rideBtn = el('button', { type: 'button', class: 'ib ride' }, [ball])
rideBtn.addEventListener('click', COMMANDS.r)
ui.steps.append(rideBtn)

const soundBtn = mark(ICON.sound, 'Sound off', hear, 'M')
const furtherBtn = mark(ICON.further, 'Further off', COMMANDS['-'], '−')
const nearerBtn = mark(ICON.nearer, 'Nearer', COMMANDS['+'], '+')
ui.left.append(mark(ICON.home, 'Home', COMMANDS.h, 'H'), soundBtn, furtherBtn, nearerBtn)
ui.right.append(mark(ICON.reroll, 'Another multiverse', COMMANDS.n, 'N'))

const seedLine = seedRow(() => atlas.seed, (seed) => steer(() => another(seed))(), 'Copy a link to this place')
const speedChips = speeds(setSpeed)
const dims = el('span')
let exportScale = loadView().exportScale
const scaleChips = chips('Size', EXPORT_SCALES, (v) => `${v}×`, (v) => {
  exportScale = v
  saveView({ ...loadView(), exportScale })
  sync()
})
/** How much of a picture is painted, 0 to 1, while there is one on its way. */
let filing: number | null = null
const filed = (done: number | null) => {
  filing = done
  if (alive) sync()
}
const saveBtn = act('Picture', 'This view as a PNG', () => {
  filed(0)
  void save().catch((err) => {
    console.error(err)
    return false
  }).then((done) => {
    filed(null)
    if (alive) said(saveBtn, done ? 'Saved' : 'Not saved')
  })
})
/** What is seen now, as a file: all of the window, as it is with the card away. It is painted apart, and meanwhile this goes on. */
async function save(): Promise<boolean> {
  const [plane, times] = [atlas, density(exportScale, innerWidth, innerHeight) / density()]
  const now = [{ ...cam, k: cam.k * times }, t, air, dive && { ...dive }, rider] as const
  const picture = await still(root, plane, [innerWidth, innerHeight], times, (on) => on.draw(...now), () => alive && atlas === plane, filed)
  const blob = picture && await new Promise<Blob | null>((done) => picture.toBlob(done, 'image/png'))
  if (blob) downloadBlob(blob, `contraptions-multiverse-${plane.seed}.png`)
  return !!blob
}
ui.settings.append(
  seedLine.node,
  setting('Speed', speedChips.node),
  setting('Size', scaleChips.node, dims),
  setting('Save', acts(saveBtn)),
)

function sync(): void {
  ui.show(paused || sound.auto.phase === 'held' ? 'play' : 'pause')
  const rides = rider ? 'Let go' : 'Ride a ball'
  rideBtn.classList.toggle('on', !!rider)
  rideBtn.setAttribute('aria-label', rides)
  rideBtn.title = `${rides} (R)`
  remark(soundBtn, sound.sounds ? ICON.sound : ICON.muted, sound.sounds ? 'Sound off' : 'Sound on', 'M')
  seedLine.sync()
  speedChips.set(speed)
  scaleChips.set(exportScale)
  if (filing !== null) saveBtn.textContent = `${Math.round(filing * 100)}%`
  else if (!saveBtn.dataset.word) saveBtn.textContent = 'Picture'
  saveBtn.disabled = filing !== null || !!opening
}

/** The universe that it is all about: the ball's that you are on, or that the opening is of; or the one in the middle, or on the way there. */
const here = (): [number, number] => {
  if (rider) return [rider.i, rider.j]
  const { x, y } = flight?.to ?? cam
  return opening?.at ?? [Math.floor(x / W), Math.floor(y / H)]
}
const touch = matchMedia('(pointer: coarse)').matches
/** Until when the bar says what can be done, before it says where you are. */
let greeting = 0
let told = ''
function tell(): void {
  const [i, j] = here()
  const id = atlas.realm(i, j)
  if (id !== placed) places.set((placed = id))
  const u = stage.make(i, j)
  // The machine the ball is in, while it is in one.
  const now = rider && trackAt(u.tracks[rider.track], t - boarded(u, rider)).placed?.c.name
  const can = `${touch ? 'Tap' : 'Click'} a ball to ride it, a window to go in`
  // The card has the name of the world already, so under that it says which one of them.
  const [name, sub, under] = clock < greeting ? ['Drag to look around', can, can] : [u.name, now ?? u.realm.school, now ?? u.name]
  if (told === (told = [name, sub, under].join('|'))) return
  ui.say(name, sub, under, true)
}

let visited = false
function look(): void {
  // The starting universe always counts. After that, count close views and rides,
  // but not the worlds passed over in flight or shown on the zoomed-out wall.
  if (!visited || (!flight && !dive && (rider || cam.k > 34))) remember(atlas.realm(...here()))
  visited = true
}
let turn = 0
/** The worlds as they hang at home, painted as their grounds come, and then again one after another: for as long as the list is open. */
function portraits(): void {
  const dpr = Math.min(2, devicePixelRatio || 1)
  let left = 3
  for (let n = 0; n < tiles.length && left > 0; n++) {
    const k = (turn + n) % tiles.length
    const { picture } = tiles[k]
    const w = Math.round(picture.clientWidth * dpr)
    if (!w) return
    if (picture.width !== w) {
      picture.width = w
      picture.height = Math.round((w * H) / W)
    }
    if (stage.portrait(k % PW, Math.floor(k / PW), picture, t, air)) left--
  }
  turn = (turn + 3) % tiles.length
}
/** The ball as the world you are in has it. */
function ballOn(c: HTMLCanvasElement, id: RealmId, spin: number): void {
  const dpr = Math.min(3, devicePixelRatio || 1)
  const w = Math.round(c.clientWidth * dpr)
  if (!w) return
  if (c.width !== w) c.width = c.height = w
  const g = ctxOf(c)
  const { ball, pals } = REALMS[id]
  g.setTransform(1, 0, 0, 1, 0, 0)
  // Some worlds' balls leave the context less than fully opaque (the cave's thins it a little on every draw), and this
  // canvas is drawn again every frame, so without this the ball fades out, and stays faded in every world after.
  g.globalAlpha = 1
  g.clearRect(0, 0, w, w)
  // A ball is a fifth of a cell in radius: at that size its lines are the right weight.
  const s = w / 0.58
  g.scale(s, s)
  g.lineCap = g.lineJoin = 'round'
  ball(g, { x: 0.29, y: 0.29, r: 0.2, spin, stretch: 1, angle: 0 }, pals[0])
}
/** What moves on the card, or changes as you go about. */
function card(): void {
  if (!cardOut()) return
  ballOn(ball, atlas.realm(...here()), t * 2.4)
  portraits()
  const k = goal ?? cam.k
  furtherBtn.disabled = !opening && k < LEAST() * 1.001
  nearerBtn.disabled = !opening && k > MOST * 0.999
  const px = density(exportScale, innerWidth, innerHeight)
  const file = `${Math.round(innerWidth * px)} × ${Math.round(innerHeight * px)}`
  if (dims.textContent !== file) dims.textContent = file
}

/** Milliseconds that it stands still for music on its way, with nothing to press, before the stage says what for. */
const LATE = 1500
let noted = ''
/** The word on the stage for music that is slow to come; or, for as long as it takes to read, for music that is not to be had. */
function remind(late: boolean): void {
  const now = bare ? '' : late ? 'Waiting for the music…' : sound.auto.lost ? 'The music would not play. It all goes on without it.' : ''
  if (now === noted) return
  noted = now
  note.hidden = !now
  note.classList.toggle('brief', !late)
  without.hidden = !late
  words.textContent = now
}

/* ------------------------------------------------------------------ the address */

let written = 0
/** As it was last left. */
let wrote = location.search
function address(): void {
  // In the opening there is no place yet; but the card can copy a link, and that is to have the seed in it.
  if (performance.now() - written < 700 || dive || (opening && !cardOut()) || !mine()) return
  written = performance.now()
  const q = new URLSearchParams(location.search)
  q.set('seed', atlas.seed)
  if (!opening) q.set('at', `${cam.x.toFixed(1)},${cam.y.toFixed(1)},${Math.round(cam.k)}`)
  const url = `${location.pathname}?${q.toString().replaceAll('%2C', ',')}`
  try {
    if (`${location.pathname}${location.search}` !== url) history.replaceState(history.state, '', url)
  } catch {
    // A page with no address of its own (a file handed over whole) has nowhere to write it.
  }
  wrote = location.search
}
// Back from one visit here to another, past those to other modes that were between them: to the place that it was left at.
addEventListener('popstate', () => {
  if (!mine() || location.search === wrote) return
  const q = new URLSearchParams(location.search)
  steer(() => {
    another(q.get('seed') ?? undefined)
    place(q.get('at'))
  })()
}, { signal })

/* ------------------------------------------------------------------ go */

if (!place(params.get('at')) && pinned) Object.assign(cam, { x: W * 1.5, y: H * 1.5, k: Math.min(size().w / (W * 3), size().h / (H * 3)) })
if (bare && !document.body.classList.contains('bare')) shell.toggleBare()

let last = performance.now()
/** Set by whoever is taking stills: the clock is theirs. */
let held = false

/** The opening is over. It has been riding a ball for some time, so there is nothing to catch up with. */
function opened(left?: Left): void {
  if (!opening) return
  opening = stage.act = null
  document.documentElement.classList.remove('opening')
  // Where nothing moves, or it was cut short, the set does not go out of view by itself.
  if (!left || calm) stage.strike()
  sync()
  if (!left) return
  t = air = clock = left.t
  shell.wake()
  greeting = clock + 6.5
  if (calm) return
  ride(left.rider)
  Object.assign(cam, left.cam)
  boarding = 4
  goal = null
}

function step(dt: number): void {
  // It stands still while its music is waited for, as it does when it is paused.
  const go = held || bare || !sound.auto.waits
  const going = go && !paused
  remind(!go && over.node.hidden && sound.auto.quiet > LATE)
  // Left alone, the bar goes: but not while it has something to say, nor ever for whoever would rather things kept still.
  shell.hold(calm || clock < greeting)
  if (opening) {
    // There is nothing on the blue where the button is; nor until it is known whether there is to be one.
    opening.blank = !go && (!over.node.hidden || sound.auto.quiet < 250)
    const left = opening.step(going ? dt * speed : 0, size())
    if (left) {
      opened(left)
      look()
    } else if (opening.at) {
      tell()
      card()
    }
    return
  }
  if (going) t += dt * speed
  air += dt * speed
  clock += dt
  move(dt, going)
  stage.draw(beside(cam, size()), t, air, dive, rider)
  tell()
  look()
  card()
}
let raf = 0
function loop(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  sound.look()
  // Not in anybody's stills.
  if (held) over.node.hidden = true
  else {
    if (!bare) over.follow(sound.auto)
    step(dt)
    address()
  }
  raf = requestAnimationFrame(loop)
}
sound.start()
sync()
// The first of it now, and not on the next frame: until then the canvas is black.
if (opening) step(0)
else look()
raf = requestAnimationFrame(loop)

/** For the console, and for whoever takes the stills. */
Object.assign(window, {
  multiverse: {
    cam, stage, sound, fly, visit, ride, rideNearest, plunge, another, ballNear,
    where: (r: Rider) => where(r, t),
    hold: (on: boolean) => { stage.exact = held = on },
    step,
    look: (x: number, y: number, k: number) => { opened(); goal = null; Object.assign(cam, { x, y, k }) },
    togglePanel: shell.toggle,
    get opening() { return opening },
    set t(v: number) { t = v },
    get t() { return t },
    get rider() { return rider },
    get crossed() { return crossed },
    get atlas() { return atlas },
    get dive() { return dive },
    set speed(v: number) { setSpeed(v) },
  },
})

  return () => {
    alive = false
    cancelAnimationFrame(raf)
    gone.abort()
    sound.destroy()
    stage.close()
    ui.destroy()
    shell.hold(false)
    document.documentElement.classList.remove('opening')
    if (bare && document.body.classList.contains('bare')) shell.toggleBare()
    delete (window as { multiverse?: unknown }).multiverse
  }
}

registerMode('multiverse', start)
