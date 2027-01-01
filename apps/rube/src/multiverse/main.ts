import './style.css'
import { clamp, easeInOutCubic, lerp } from '../../../../src/core/ease'
import { randomSeed } from '../../../../src/core/seed'
import { createPlayOver } from '../../../../src/ui/play-over'
import { Atlas, EVERY, H, PH, PW, SHORT, W, type RealmId } from './atlas'
import { ctxOf } from './kit'
import { HOLE, boarded, ballsOn, next, trackAt, type Rider } from './plan'
import { CALLED, REALMS } from './realms'
import { Opening, type Left } from './opening'
import { Sound } from './sound'
import { Stage, type Camera, type Dive } from './stage'

/**
 * Blue Ball Multiverse: a plane of universes with no edge, and one blue ball after another going through them.
 *
 * It opens on its name (`opening.ts`), which ends on a ball. Drag, scroll or the arrow keys go any way you like, for as
 * long as you like; a ball clicked is ridden; a wormhole clicked is gone through; a world picked from the panel is flown
 * to. Leave it alone and there is nothing on the screen but the wall. The seed and the place are in the URL, so anywhere
 * is a link; but refresh the page and it opens on its name again.
 *
 * It goes with its music (`sound.ts`). Where the browser wants a press for that, it waits for one before it begins, and
 * again wherever the music is stopped.
 *
 *   ?seed=<seed>  the plane      ?at=<x>,<y>,<k>  where the camera is, in cells, and how near
 *   ?realm=<id>   every universe of one realm, to look at its set   ?bare=1  no chrome
 */

const HOME = { x: (PW / 2) * W, y: (PH / 2) * H }
const params = new URLSearchParams(location.search)
const pinned = EVERY.find((id) => id === params.get('realm')) ?? null
const bare = params.get('bare') === '1'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const canvas = document.querySelector<HTMLCanvasElement>('#plane')!
let atlas = new Atlas(params.get('seed') || (params.has('at') ? 'multiverse' : randomSeed()), pinned)
const stage = new Stage(canvas, atlas)

/* ------------------------------------------------------------------ the clock */

let t = 40
let clock = 40
let paused = false
let speed = 1

/* ------------------------------------------------------------------ the camera */

const size = () => ({ w: canvas.clientWidth || innerWidth, h: canvas.clientHeight || innerHeight })
/** As far off as about two deals of worlds: any further and they are only colours. */
const MANY = 50
const LEAST = () => Math.sqrt((size().w * size().h) / (W * H * MANY))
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
let dive: (Dive & { from: Camera; t0: number; dur: number }) | null = null
/** Going to somewhere: out, over and in again. */
let flight: { from: Camera; to: Camera; dip: number; t0: number; dur: number } | null = null
/** Seconds the camera has been catching up with a ball just boarded. */
let boarding = 0

const where = (r: Rider, at: number) => {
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
  sync()
}
/** With the panel open the ball is kept in the middle of what is left above it. */
const lift = () => (panel.hidden ? 0 : Math.max(0, size().h - panel.offsetTop) / 2)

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
  const { w, h } = size()
  // Large enough that the window's glass covers the corners.
  const grow = Math.max(2, (Math.hypot(w, h) / 2 / (HOLE * cam.k)) * 1.12)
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
      const p = where(rider, t + (n - 1) * 0.16)
      x += p.x / 5
      y += p.y / 5
    }
    const pull = 1 - Math.exp(-dt * lerp(1.2, 5.5, clamp(boarding / 2.6)))
    cam.x += (x - cam.x) * pull
    cam.y += (y + lift() / cam.k - cam.y) * pull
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

/** The opening, while it is on; whether there is to be one is settled in the page's head, before anything is painted. */
let opening = document.documentElement.classList.contains('opening') && !pinned ? new Opening(stage, rideNear, calm) : null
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
  if (!panel.hidden) {
    open(false)
    return
  }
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
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down',
}
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const waits = !over.node.hidden
  if (e.key === ' ' || e.key === 'Enter') {
    // The press that it waits for, wherever the keyboard is; but on a button or a link, they are for that. Held down
    // they are one press, or that would hurry on, or pause, what it has just started.
    const own = e.target instanceof Element && e.target.closest('button, a')
    if (own && waits) return
    if (!own && (waits || e.repeat)) {
      e.preventDefault()
      if (!e.repeat) sound.press()
      return
    }
  }
  if (opening) {
    // Any key has it come to its end. But while it stands still for its music M has it go on without; and under the
    // button, before it has begun, there is only that.
    if (!sound.auto.waits || e.key.toLowerCase() !== 'm') return waits ? undefined : opening.hurry()
  }
  const way = KEYS[e.key]
  if (way) {
    e.preventDefault()
    flight = null
    if (rider) ride(null)
    down.add(way)
    return
  }
  const does = COMMANDS[e.key.toLowerCase()]
  if (!does || (e.key === ' ' && e.target instanceof HTMLButtonElement)) return
  e.preventDefault()
  does()
})
addEventListener('keyup', (e) => {
  const way = KEYS[e.key]
  if (way) down.delete(way)
})
addEventListener('blur', () => down.clear())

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
  told = ''
  // The lights go down between one and the next.
  canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 0 : 700, easing: 'ease-out' })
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
const sound = new Sound(() => {
  if (sound.auto.lost) {
    // Said on the bar.
    greeting = clock + 6.5
    stir()
  }
  sync()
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
canvas.after(over.node)
// Bare, there is no button either, and nothing waits for it: the first press of anything brings the music in. Of anything
// that the browser counts as one, that is: in Firefox an arrow key is none.
if (bare) for (const type of ['click', 'keydown'] as const) addEventListener(type, () => {
  if (sound.auto.phase === 'held' && navigator.userActivation?.isActive !== false) sound.press()
}, true)

const COMMANDS: Record<string, () => void> = {
  r: rideNearest,
  z: whole,
  h: home,
  n: () => another(),
  m: hear,
  o: () => open(panel.hidden),
  ' ': pause,
  escape: () => (panel.hidden ? ride(null) : open(false)),
  '=': () => nearer(1.4),
  '+': () => nearer(1.4),
  '-': () => nearer(1 / 1.4),
}
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-key]')) {
  b.addEventListener('click', (e) => {
    // Where the bar says that it waits for the music, that is the way on without it, for whoever has no M.
    if (late && b === buttons.ride) hear()
    else if (opening) opening.hurry()
    else COMMANDS[b.dataset.key!]()
    // A mouse is done with it; a keyboard is still there.
    if (e.detail) b.blur()
  })
}

/* ------------------------------------------------------------------ the bar */

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!
const label = { name: $('#name'), sub: $('#sub') }
const buttons = { ride: $('.ride'), pause: $('[data-key=" "]'), sound: $('[data-key="m"]'), more: $('.more') }
const touch = matchMedia('(pointer: coarse)').matches
let told = ''

function sync(): void {
  for (const [b, on, says] of [[buttons.ride, !!rider, late ? 'Go on without the music' : rider ? 'Let go' : 'Ride a ball'], [buttons.pause, paused, paused ? 'Play' : 'Pause'], [buttons.sound, sound.sounds, sound.sounds ? 'Sound off' : 'Sound on']] as const) {
    b.classList.toggle('on', on)
    b.setAttribute('aria-label', says)
    b.title = `${says} (${b.dataset.key === ' ' ? 'Space' : late && b === buttons.ride ? 'M' : b.dataset.key!.toUpperCase()})`
  }
}

const here = (): [number, number] => (rider ? [rider.i, rider.j] : [Math.floor(cam.x / W), Math.floor(cam.y / H)])
/** Until when the bar says what can be done, before it says where you are. */
let greeting = 0
/** Milliseconds that it stands still for music on its way, with nothing to press, before the bar says what for. */
const LATE = 1500
let late = false
function say(name: string, sub: string): void {
  if (`${name}|${sub}` === told) return
  told = `${name}|${sub}`
  label.name.textContent = name
  label.sub.textContent = sub
}
function tell(): void {
  if (late) return say('Waiting for the music', `${touch ? 'Tap here' : 'M'} to go on without it`)
  if (clock < greeting) return sound.auto.lost ? say('The music would not play', 'It all goes on without it') : say('Drag to look around', `${touch ? 'Tap' : 'Click'} a ball to ride it, a window to go in`)
  const u = stage.make(...here())
  // The machine the ball is in, while it is in one.
  const now = rider && trackAt(u.tracks[rider.track], t - boarded(u, rider)).placed?.c.name
  say(u.name, now ?? u.realm.school)
}

/* ------------------------------------------------------------------ the panel */

const panel = $('#panel')
const shelf = $('#shelf')
/** Worlds that have been looked at from near by, or ridden through. */
const seen = new Set<RealmId>()
try {
  for (const id of JSON.parse(localStorage.getItem('multiverse:seen') ?? '[]')) if (EVERY.includes(id)) seen.add(id)
} catch {
  // Nowhere to have written it.
}
let looking: string | null = null
function remember(id: RealmId): void {
  if (seen.has(id)) return
  seen.add(id)
  if (!panel.hidden) mark()
  try {
    localStorage.setItem('multiverse:seen', JSON.stringify([...seen]))
  } catch {
    // Then it is only for now.
  }
}
function look(): void {
  if (opening) return
  const [i, j] = here()
  const first = looking === null
  if (looking !== `${i},${j}`) {
    looking = `${i},${j}`
    if (!panel.hidden) mark()
  }
  // The starting universe always counts. After that, count close views and rides,
  // but not the worlds passed over in flight or shown on the zoomed-out wall.
  if (first || (!flight && !dive && (rider || cam.k > 34))) remember(atlas.realm(i, j))
}
const tiles = EVERY.map((id) => {
  const b = document.createElement('button')
  const picture = document.createElement('canvas')
  b.append(picture)
  b.setAttribute('aria-label', CALLED[id])
  b.addEventListener('click', () => {
    open(false)
    visit(id)
  })
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']] as const) {
    b.addEventListener(on, () => mark(id))
    b.addEventListener(off, () => mark())
  }
  shelf.append(b)
  return { id, b, picture, painted: false }
})
/** Which world you are in, which you have been to, and the name of one: that under the hand, or else that. */
function mark(under?: RealmId): void {
  const id = atlas.realm(...here())
  for (const o of tiles) {
    o.b.classList.toggle('seen', seen.has(o.id))
    o.b.classList.toggle('here', o.id === id)
  }
  $('#called').textContent = CALLED[under ?? id]
  $('#count').textContent = `${seen.size} of ${EVERY.length} seen`
}
function open(on: boolean): void {
  panel.hidden = !on
  buttons.more.classList.toggle('on', on)
  buttons.more.setAttribute('aria-expanded', String(on))
  if (!on) return
  stir()
  look()
  mark()
}
let turn = 0
/** The worlds as they hang at home, painted as their grounds come, and then again one after another. */
function portraits(): void {
  const dpr = Math.min(2, devicePixelRatio || 1)
  let left = 3
  for (let n = 0; n < tiles.length && left > 0; n++) {
    const o = tiles[(turn + n) % tiles.length]
    const k = EVERY.indexOf(o.id)
    const w = Math.round(o.picture.clientWidth * dpr)
    if (!w) return
    if (o.picture.width !== w) {
      o.picture.width = w
      o.picture.height = Math.round((w * H) / W)
      o.painted = false
    }
    if (stage.portrait(k % PW, Math.floor(k / PW), o.picture, t, clock)) {
      o.painted = true
      left--
    }
  }
  turn = (turn + 3) % tiles.length
}

/* ------------------------------------------------------------------ alone with it */

/** Seconds without a hand on it before there is nothing on the screen but the wall. */
const LEFT = 4.5
let stirred = 0
const stir = () => {
  stirred = clock
  document.body.classList.remove('idle')
}
for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'focusin'] as const) addEventListener(e, stir, { passive: true, capture: true })

let written = 0
function address(): void {
  if (opening || performance.now() - written < 700 || dive) return
  written = performance.now()
  const q = new URLSearchParams(location.search)
  q.set('seed', atlas.seed)
  q.set('at', `${cam.x.toFixed(1)},${cam.y.toFixed(1)},${Math.round(cam.k)}`)
  const url = `${location.pathname}?${q.toString().replaceAll('%2C', ',')}`
  try {
    if (`${location.pathname}${location.search}` !== url) history.replaceState(null, '', url)
  } catch {
    // A page with no address of its own (a file handed over whole) has nowhere to write it.
  }
}

/* ------------------------------------------------------------------ go */

const asked = params.get('at')?.split(',').map(Number)
if (asked?.length === 3 && asked.every(Number.isFinite)) Object.assign(cam, { x: asked[0], y: asked[1], k: clamp(asked[2], LEAST(), MOST) })
else if (pinned) Object.assign(cam, { x: W * 1.5, y: H * 1.5, k: Math.min(size().w / (W * 3), size().h / (H * 3)) })
if (bare) document.body.classList.add('bare')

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
  if (!left) return
  t = clock = left.t
  stir()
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
  const wasLate = late
  late = !go && over.node.hidden && sound.auto.quiet > LATE
  if (late !== wasLate) {
    document.documentElement.classList.toggle('late', late)
    sync()
  }
  if (late) stir()
  if (opening) {
    // There is nothing on the blue where the button is; nor until it is known whether there is to be one.
    opening.blank = !go && (!over.node.hidden || sound.auto.quiet < 250)
    // The bar is there in the opening only for this.
    if (late) {
      tell()
      chrome()
    }
    const left = opening.step(go ? dt : 0, size())
    if (left) {
      opened(left)
      look()
    }
    return
  }
  if (!paused && go) t += dt * speed
  clock += dt
  move(dt)
  stage.draw(cam, t, clock, dive, rider)
  tell()
  look()
  chrome()
}
const icon = $<HTMLCanvasElement>('#ball')
function chrome(): void {
  if (bare) return
  // Not while there is a hand on it, or a panel open; and for whoever would rather things kept still, never.
  if (!calm && panel.hidden && clock - stirred > LEFT && clock > greeting && !document.querySelector('.bar:hover')) document.body.classList.add('idle')
  // The ball is drawn even while the bar is away: a bar that is still up because something in it has the focus would
  // otherwise show an empty circle, and a canvas that was never painted stays empty until the bar comes back.
  ballOn(icon, atlas.realm(...here()), t * 2.4)
  if (document.body.classList.contains('idle')) return
  if (!panel.hidden) portraits()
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
  requestAnimationFrame(loop)
}
sound.start()
sync()
// The first of it now, and not on the next frame: until then the canvas is black.
if (opening) step(0)
else look()
requestAnimationFrame(loop)

/** For the console, and for whoever takes the stills. */
Object.assign(window, {
  multiverse: {
    cam, stage, sound, fly, visit, open, ride, rideNearest, plunge, another, ballNear,
    where: (r: Rider) => where(r, t),
    hold: (on: boolean) => { stage.exact = held = on },
    step,
    look: (x: number, y: number, k: number) => { opened(); goal = null; Object.assign(cam, { x, y, k }) },
    get opening() { return opening },
    set t(v: number) { t = v },
    get t() { return t },
    get rider() { return rider },
    get crossed() { return crossed },
    get panel() { return !panel.hidden },
    get idle() { return document.body.classList.contains('idle') },
    stir,
    get atlas() { return atlas },
    get dive() { return dive },
    set speed(v: number) { speed = v },
  },
})
export type { RealmId }
