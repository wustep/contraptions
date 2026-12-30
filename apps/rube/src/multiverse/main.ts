import './style.css'
import { clamp } from '../../../../src/core/ease'
import { randomSeed } from '../../../../src/core/seed'
import { Atlas, EVERY, H, W, type RealmId } from './atlas'
import { ctxOf } from './kit'
import { CALLED, REALMS } from './realms'
import { Opening, type Left } from './opening'
import type { Rider } from './plan'
import { createPlane } from './plane'
import { createPortraits } from './portraits'
import { Sound } from './sound'
import { Stage } from './stage'

/**
 * Blue Ball Multiverse: a plane of universes with no edge, and one blue ball after another going through them.
 *
 * It opens on its name (`opening.ts`), which ends on a ball. Drag, scroll or the arrow keys go any way you like, for as
 * long as you like; a ball clicked is ridden; a wormhole clicked is gone through (all of that is `plane.ts`); a world
 * picked from the panel is flown to. Leave it alone and there is nothing on the screen but the wall. The seed and the
 * place are in the URL, so anywhere is a link; but refresh the page and it opens on its name again.
 *
 *   ?seed=<seed>  the plane      ?at=<x>,<y>,<k>  where the camera is, in cells, and how near
 *   ?realm=<id>   every universe of one realm, to look at its set   ?bare=1  no chrome
 */

const params = new URLSearchParams(location.search)
const pinned = EVERY.find((id) => id === params.get('realm')) ?? null
const bare = params.get('bare') === '1'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const canvas = document.querySelector<HTMLCanvasElement>('#plane')!
const stage = new Stage(canvas, new Atlas(params.get('seed') || (params.has('at') ? 'multiverse' : randomSeed()), pinned))

/* ------------------------------------------------------------------ the plane */

/** The opening, while it is on. */
let opening: Opening | null = null

const plane = createPlane(stage, calm, {
  // With the panel open the ball is kept in the middle of what is left above it.
  lift: () => (panel.hidden ? 0 : Math.max(0, plane.size().h - panel.offsetTop) / 2),
  busy(e) {
    // One that is still running on from the page before is no hand on it.
    if (e.type === 'wheel' && opening && opening.s < 1) return true
    // The opening is not to be steered. A hand on the controls has it come to its end, which is a ride.
    opening?.hurry()
    return !!opening
  },
  tapped() {
    if (panel.hidden) return false
    open(false)
    return true
  },
  entered: remember,
  changed: sync,
})
const { cam } = plane

// Whether there is to be an opening is settled in the page's head, before anything is painted.
if (document.documentElement.classList.contains('opening') && !pinned) opening = new Opening(stage, plane.rideNear, calm)

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  // The keyboard starts the music from its own button without hurrying the opening.
  if (e.target === playMusic && (e.key === 'Enter' || e.key === ' ')) return
  if (opening) return opening.hurry()
  if (plane.steer(e)) return
  const does = COMMANDS[e.key.toLowerCase()]
  if (!does || (e.key === ' ' && e.target instanceof HTMLButtonElement)) return
  e.preventDefault()
  does()
})

/* ------------------------------------------------------------------ the music */

const sound = new Sound()
function hear(): void {
  sound.toggle()
  sync()
}
/** Where the browser will not start the music by itself: a play button on the ball, until the music plays or the opening is over. */
const playMusic = document.createElement('button')
playMusic.type = 'button'
playMusic.className = 'play-music'
playMusic.setAttribute('aria-label', 'Play music')
playMusic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 4.8v14.4L19.2 12z"/></svg>'
playMusic.hidden = true
playMusic.addEventListener('click', () => sound.start())
document.body.append(playMusic)

function showPlay(): void {
  const c = opening?.center
  // Once the camera is so far back that the ball is too small for it, it waits until the ball is near again.
  const show = !bare && !!c && c.r >= 60 && sound.on && sound.blocked
  if (playMusic.hidden === show) playMusic.hidden = !show
  if (!show || !c) return
  const { w, h } = plane.size()
  // Above the word BLUE, on the same blue, so that both can be seen: on a wide screen the word is taller than the rest allows for.
  const y0 = c.y - Math.max(Math.min(c.r * 0.52, h * 0.19, 150), c.word + 56)
  const icon = clamp(c.r * 0.4, 24, 40)
  const x = clamp(c.x, 28, Math.max(28, w - 28))
  const y = clamp(y0, 28, Math.max(28, h - 28))
  playMusic.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
  playMusic.style.setProperty('--icon', `${icon.toFixed(1)}px`)
}

/* ------------------------------------------------------------------ commands */

const COMMANDS: Record<string, () => void> = {
  ...plane.commands,
  m: hear,
  o: () => open(panel.hidden),
  escape: () => (panel.hidden ? plane.ride(null) : open(false)),
}
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-key]')) {
  b.addEventListener('click', (e) => {
    if (opening) return opening.hurry()
    COMMANDS[b.dataset.key!]()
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
  const { rider, paused } = plane
  for (const [b, on, says] of [[buttons.ride, !!rider, rider ? 'Let go' : 'Ride a ball'], [buttons.pause, paused, paused ? 'Play' : 'Pause'], [buttons.sound, sound.on, sound.on ? 'Sound off' : 'Sound on']] as const) {
    b.classList.toggle('on', on)
    b.setAttribute('aria-label', says)
    b.title = `${says} (${b.dataset.key === ' ' ? 'Space' : b.dataset.key!.toUpperCase()})`
  }
}

/** Until when the bar says what can be done, before it says where you are. */
let greeting = 0
function say(name: string, sub: string): void {
  if (`${name}|${sub}` === told) return
  told = `${name}|${sub}`
  label.name.textContent = name
  label.sub.textContent = sub
}
function tell(): void {
  if (plane.clock < greeting) return say('Drag to look around', `${touch ? 'Tap' : 'Click'} a ball to ride it, a window to go in`)
  const u = stage.make(...plane.here())
  say(u.name, plane.machine() ?? u.realm.school)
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
  const [i, j] = plane.here()
  const first = looking === null
  if (looking !== `${i},${j}`) {
    looking = `${i},${j}`
    if (!panel.hidden) mark()
  }
  // The starting universe always counts. After that, count close views and rides,
  // but not the worlds passed over in flight or shown on the zoomed-out wall.
  if (first || (!plane.going && (plane.rider || cam.k > 34))) remember(plane.atlas.realm(i, j))
}
const portraits = createPortraits(plane)
const tiles = portraits.each.map(({ id, picture }) => {
  const b = document.createElement('button')
  b.append(picture)
  b.setAttribute('aria-label', CALLED[id])
  b.addEventListener('click', () => {
    open(false)
    plane.visit(id)
  })
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']] as const) {
    b.addEventListener(on, () => mark(id))
    b.addEventListener(off, () => mark())
  }
  shelf.append(b)
  return { id, b }
})
/** Which world you are in, which you have been to, and the name of one: that under the hand, or else that. */
function mark(under?: RealmId): void {
  const id = plane.atlas.realm(...plane.here())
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

/* ------------------------------------------------------------------ alone with it */

/** Seconds without a hand on it before there is nothing on the screen but the wall. */
const LEFT = 4.5
let stirred = 0
const stir = () => {
  stirred = plane.clock
  document.body.classList.remove('idle')
}
for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown', 'focusin'] as const) addEventListener(e, stir, { passive: true, capture: true })

let written = 0
function address(): void {
  if (opening || performance.now() - written < 700 || plane.dive) return
  written = performance.now()
  const q = new URLSearchParams(location.search)
  q.set('seed', plane.atlas.seed)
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
if (asked?.length === 3 && asked.every(Number.isFinite)) plane.look({ x: asked[0], y: asked[1], k: plane.within(asked[2]) })
else if (pinned) plane.look({ x: W * 1.5, y: H * 1.5, k: plane.fitOf(3) })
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
  plane.t = plane.clock = left.t
  stir()
  greeting = plane.clock + 6.5
  if (!calm) plane.board(left.rider, left.cam)
}

function step(dt: number): void {
  if (opening) {
    const left = opening.step(dt, plane.size())
    if (left) {
      opened(left)
      look()
    }
    showPlay()
    return
  }
  showPlay()
  plane.step(dt)
  plane.draw()
  tell()
  look()
  sound.hold(plane.paused)
  chrome()
}
const icon = $<HTMLCanvasElement>('#ball')
function chrome(): void {
  if (bare) return
  // Not while there is a hand on it, or a panel open; and for whoever would rather things kept still, never.
  if (!calm && panel.hidden && plane.clock - stirred > LEFT && plane.clock > greeting && !document.querySelector('.bar:hover')) document.body.classList.add('idle')
  // The ball is drawn even while the bar is away: a bar that is still up because something in it has the focus would
  // otherwise show an empty circle, and a canvas that was never painted stays empty until the bar comes back.
  ballOn(icon, plane.atlas.realm(...plane.here()), plane.t * 2.4)
  if (document.body.classList.contains('idle')) return
  if (!panel.hidden) portraits.paint()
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
  if (!held) {
    step(dt)
    address()
  }
  requestAnimationFrame(loop)
}
sync()
// The first of it now, and not on the next frame: until then the canvas is black.
if (opening) step(0)
else look()
requestAnimationFrame(loop)

/** For the console, and for whoever takes the stills. */
const { fly, visit, ride, rideNearest, plunge, another, ballNear, where } = plane
Object.assign(window, {
  multiverse: {
    cam, stage, sound, fly, visit, open, ride, rideNearest, plunge, another, ballNear,
    where: (r: Rider) => where(r),
    hold: (on: boolean) => { stage.exact = held = on },
    step,
    look: (x: number, y: number, k: number) => { opened(); plane.look({ x, y, k }) },
    get opening() { return opening },
    set t(v: number) { plane.t = v },
    get t() { return plane.t },
    get rider() { return plane.rider },
    get crossed() { return plane.crossed },
    get panel() { return !panel.hidden },
    get idle() { return document.body.classList.contains('idle') },
    stir,
    get atlas() { return plane.atlas },
    get dive() { return plane.dive },
    set speed(v: number) { plane.speed = v },
  },
})
export type { RealmId }
