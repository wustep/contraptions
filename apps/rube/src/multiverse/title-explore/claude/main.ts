import './style.css'
import { ballpoint } from './ballpoint'
import { cutOut } from './cut-out'
import { pullBack } from './pull-back'
import { worldsGoBy } from './worlds-go-by'
import { onLoan } from './on-loan'
import { PAPER } from './type'
import { Wall, type Opening, type Playing, type Size } from './wall'

/**
 * Five other ways for the name to open, to be played one against another. Each plays over the real wall and ends as the
 * one at `/multiverse/` does, riding a ball; none of them is used there. For whoever would rather things kept still,
 * each is only its name, held for a moment, and then the wall.
 *
 *   ?v=<id>   which to play     1 to 5 plays one, R plays it again, space stops it, the arrows go a frame at a time
 */

const OPENINGS: Opening[] = [pullBack, ballpoint, cutOut, onLoan, worldsGoBy]

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!
const plane = $<HTMLCanvasElement>('#plane')
const sheet = $<HTMLCanvasElement>('#sheet')
const g = sheet.getContext('2d')!
const wall = new Wall(plane)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
/** Set by whoever is taking stills: the clock is theirs. */
let held = false

const size = (): Size => ({ w: sheet.clientWidth || innerWidth, h: sheet.clientHeight || innerHeight })
let at: Size = size()
let now = OPENINGS.find((o) => o.id === new URLSearchParams(location.search).get('v')) ?? OPENINGS[0]
let playing: Playing = now.make(wall, at)
/** Seconds since it began, and how far into it that is: the same, but for whoever would rather things kept still. */
let s = 0
const STILL = 2.4
const into = () => (!calm || held ? s : s < STILL ? now.card : now.over + s - STILL)
let stopped = false
/** Whether all that it needs has been painted, and when that was begun. */
let ready = false
let asked = 0
/** How many of its views have been. */
let painted = 0

function clean(): void {
  const dpr = Math.min(2, devicePixelRatio || 1)
  const [w, h] = [Math.round(at.w * dpr), Math.round(at.h * dpr)]
  if (sheet.width !== w || sheet.height !== h) {
    sheet.width = w
    sheet.height = h
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  g.clearRect(0, 0, w, h)
  g.setTransform(w / at.w, 0, 0, h / at.h, 0, 0)
  g.lineCap = g.lineJoin = 'round'
}

/**
 * Paint what it is going to need of the wall; true when there is nothing left to wait for. One view of it at a time, and
 * on to the next as soon as that has all it wants, to keep whoever is painting busy.
 */
function prepare(): boolean {
  const view = playing.warm[painted]
  if (!view) return true
  wall.show(view.cam, view.t)
  if (!wall.stage.waiting) painted++
  return painted === playing.warm.length
}
function draw(): void {
  clean()
  playing.draw(g, into())
}

function play(o: Opening): void {
  now = o
  at = size()
  playing = o.make(wall, at)
  s = 0
  stopped = false
  ready = false
  painted = 0
  asked = performance.now()
  for (const [i, b] of tabs.entries()) b.setAttribute('aria-current', String(OPENINGS[i] === o))
  sheet.setAttribute('aria-label', `Blue Ball Multiverse. ${o.says}`)
  document.body.classList.remove('done')
  const q = new URLSearchParams(location.search)
  q.set('v', o.id)
  history.replaceState(null, '', `${location.pathname}?${q}`)
}

/** A button let go of by a mouse or a finger lets go of the keyboard as well, so that space is still to stop with. */
function pressed(e: MouseEvent, o: Opening): void {
  if (e.detail) (e.currentTarget as HTMLElement).blur()
  play(o)
}
const tabs = OPENINGS.map((o, i) => {
  const b = document.createElement('button')
  b.innerHTML = `<i>${i + 1}</i><span></span>`
  b.querySelector('span')!.textContent = o.name
  b.title = o.says
  b.setAttribute('aria-label', `${i + 1}. ${o.name}. ${o.says}`)
  b.addEventListener('click', (e) => pressed(e, o))
  $('#names').append(b)
  return b
})
$('#again').addEventListener('click', (e) => pressed(e as MouseEvent, now))

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const o = OPENINGS[Number(e.key) - 1]
  if (o) play(o)
  else if (e.key === 'r' || e.key === 'R') play(now)
  else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) stopped = !stopped
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    stopped = true
    s = Math.max(0, s + (e.key === 'ArrowLeft' ? -1 : 1) / 30)
  } else return
  e.preventDefault()
})
addEventListener('resize', () => {
  at = size()
  playing = now.make(wall, at)
})

/** The bar is out of the way while a name is opening, unless there is a hand on it. */
let stirred = performance.now()
for (const e of ['pointermove', 'pointerdown', 'keydown', 'focusin'] as const) addEventListener(e, () => { stirred = performance.now() }, { passive: true, capture: true })

let last = performance.now()
function loop(time: number): void {
  const dt = Math.min(0.05, (time - last) / 1000)
  last = time
  requestAnimationFrame(loop)
  if (held) return
  if (!ready) {
    // Behind a blank sheet of paper, unless it is one that does without the wall to begin with; and not for ever.
    clean()
    g.fillStyle = PAPER
    g.fillRect(0, 0, at.w, at.h)
    ready = !!playing.hidden || prepare() || performance.now() - asked > 5000
    // The bar, with its name on it, is to be seen at the start of each.
    stirred = time
    return
  }
  if (!stopped) s += dt
  if (into() < (playing.hidden ?? 0)) prepare()
  draw()
  const done = into() >= now.over
  document.body.classList.toggle('done', done)
  document.body.classList.toggle('away', !done && !stopped && time - stirred > 1400)
}
play(now)
requestAnimationFrame(loop)

/** For whoever takes the stills. */
Object.assign(window, {
  titles: {
    openings: OPENINGS.map(({ id, name, over, card }) => ({ id, name, over, card })),
    hold: (on: boolean) => { wall.stage.exact = held = on },
    play: (id: string) => play(OPENINGS.find((o) => o.id === id)!),
    prepare,
    seek: (to: number) => { s = to; draw() },
    get ready() { return ready },
    get s() { return s },
    get waiting() { return wall.stage.waiting },
  },
})
