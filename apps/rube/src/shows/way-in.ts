import { MULTIVERSE, wayIn, type Way } from '../../../../src/ui/entry'
import type { ListboxItem } from '../../../../src/ui/listbox'
import { el } from '../../../../src/ui/shell'
import './way-in.css'

/**
 * The ways into Blue Ball Multiverse that stand on the stage (`src/ui/entry.ts` has all six, and says which is on).
 *
 * Each is a link, over the picture and not in it, so nothing of it is in a saved frame or a video. At a desk it does as
 * the panel's handle does: it greets a page just opened, keeps off the piece after that, and is out again for a pointer
 * that comes near, for the keyboard, and while the show is paused or the panel is open. On a phone it stays out.
 *
 * The Multiverse opens on a whole screen of blue, which is its ball seen from too near. So a press here ends on the same
 * blue, and the page changing is not seen: the ball you press is the one it opens on.
 */

/** A ball in this page's hand, in the Multiverse's blue: the line, the fill, and the dot that shows it roll. */
const BALL = '<svg class="way-ball" viewBox="-17 -17 34 34" aria-hidden="true"><circle r="15" /><circle class="dot" cx="7.2" cy="0" r="3" /></svg>'

/** The portal's spiral (`pieces/portal.ts`), 2.2 turns of it in a hole of radius `r`. */
function coil(r: number): string {
  const at = Array.from({ length: 41 }, (_, n) => {
    const f = n / 40
    const [th, out] = [f * Math.PI * 4.4, r * 0.9 * (1 - f * 0.88)]
    return `${(Math.cos(th) * out).toFixed(1)} ${(Math.sin(th) * out).toFixed(1)}`
  })
  return `M${at.join('L')}`
}

/** Its name, beside it. The corner has its own word for that, after the ball. */
const NAME = '<span class="way-name">Blue Ball Multiverse</span>'

/** What each is made of. */
const MADE: Partial<Record<Way, string>> = {
  corner: `${BALL}<span>Multiverse</span>`,
  window: `<svg class="way-stand" viewBox="-54 -54 108 129.6" aria-hidden="true"><path d="M0 50V73M-14 73H14" /><circle r="51" /><circle r="42" /></svg><span class="way-glass"><i></i><i></i></span>${BALL}${NAME}`,
  door: `<svg class="way-ring" viewBox="-40 -54 80 108" aria-hidden="true"><ellipse rx="36" ry="51" /><ellipse class="hole" rx="26" ry="41" /><g transform="scale(0.634 1)"><path d="${coil(41)}" /></g></svg>${NAME}`,
  ball: BALL + NAME,
}

/** How near the pointer comes, in px, before it comes out to meet it: as the panel's handle, `HANDLE_REACH`. */
const REACH = 128
/** When it comes in, once there is a picture to come in over, and when it has greeted for long enough; in ms. */
const GREETS = 900
const GREETED = 5200
/** How long the blue waits for the next page before it gives this one back; in ms. */
const STUCK = 10000

/** A person who would rather things did not move goes straight there, as by any link. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Stand this visit's way in on the stage, if it is one of those that stand there. The return takes it away. */
export function standWayIn(stage: HTMLElement): () => void {
  const { way } = wayIn()
  const made = MADE[way]
  if (!made) return () => {}

  const a = el('a', { class: `way-in ${way} before`, href: MULTIVERSE, draggable: 'false' })
  a.innerHTML = made
  stage.append(a)

  const timers = new Set<number>()
  const later = (ms: number, fn: () => void) => timers.add(window.setTimeout(fn, ms))
  const greet = () => {
    later(GREETS, () => a.classList.replace('before', 'greet'))
    later(GREETED, () => a.classList.remove('greet'))
  }
  // Counted from when the page is looked at, not from when a tab behind another loads it.
  if (document.visibilityState === 'visible') greet()
  else document.addEventListener('visibilitychange', greet, { once: true })

  const reach = (e: PointerEvent) => {
    const r = a.getBoundingClientRect()
    const [x, y] = [Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)]
    a.classList.toggle('near', Math.hypot(x, y) < REACH)
  }
  const gone = () => a.classList.remove('near')
  window.addEventListener('pointermove', reach)
  document.documentElement.addEventListener('pointerleave', gone)

  const stop = way === 'window' ? worldsGoBy(a) : () => {}

  /** What a press has put in motion, and how it is undone. */
  let going: { blue: HTMLElement; moves: Animation[] } | null = null
  const undo = () => {
    if (!going) return
    for (const move of going.moves) move.cancel()
    going.blue.remove()
    going = null
  }
  a.addEventListener('click', (e) => {
    // A modified click is a link's own business.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm()) return
    e.preventDefault()
    if (going) return
    const blue = el('div', { class: 'way-through' })
    document.body.append(blue)
    const moves = way === 'door' ? nextDoor(blue, a.querySelector('.way-ring')!) : [swell(blue, a.querySelector('.way-ball')!)]
    const press = (going = { blue, moves })
    void moves[0].finished.then(() => {
      location.assign(a.href)
      // Stopped on the way, it would be a blue page with nothing on it. A later press waits for as long again.
      later(STUCK, () => going === press && undo())
    }, () => {})
  })
  // Back from there, a browser may have kept this page just as it was left.
  const back = (e: PageTransitionEvent) => {
    if (e.persisted) undo()
  }
  window.addEventListener('pageshow', back)

  return () => {
    for (const t of timers) window.clearTimeout(t)
    stop()
    undo()
    window.removeEventListener('pointermove', reach)
    document.documentElement.removeEventListener('pointerleave', gone)
    document.removeEventListener('visibilitychange', greet)
    window.removeEventListener('pageshow', back)
    a.remove()
  }
}

/** The ball comes up until there is nothing else to be seen. */
function swell(blue: HTMLElement, ball: Element): Animation {
  const b = ball.getBoundingClientRect()
  const page = blue.getBoundingClientRect()
  const [x, y] = [b.left + b.width / 2, b.top + b.height / 2]
  const far = Math.hypot(Math.max(x, page.width - x), Math.max(y, page.height - y))
  const circle = (r: number) => `circle(${r}px at ${x}px ${y}px)`
  return blue.animate({ clipPath: [circle(0), circle(far)] }, { duration: 460, easing: 'cubic-bezier(0.6, 0, 0.6, 1)', fill: 'forwards' })
}

/** The whole page goes over to the right and what is next door comes after it, with the other half of the ring. */
function nextDoor(blue: HTMLElement, ring: Element): Animation[] {
  const whole = ring.cloneNode(true) as SVGSVGElement
  whole.style.top = `${ring.getBoundingClientRect().top}px`
  blue.append(whole)
  const how: KeyframeAnimationOptions = { duration: 560, easing: 'cubic-bezier(0.5, 0, 0.1, 1)', fill: 'forwards' }
  return [
    blue.animate({ translate: ['-100vw 0', '0 0'] }, how),
    ...['stage', 'panel'].map((id) => document.getElementById(id)!.animate({ translate: ['0 0', '100vw 0'] }, how)),
  ]
}

/** Seconds that the window stays on a world, and how many there are on the sheet. */
const STAYS = 4.4
const WORLDS = 8

/** The same ball, and every few seconds another world round it: the next one opens from the ball outward, as a portal's cut does. */
function worldsGoBy(a: HTMLElement): () => void {
  const [now, next] = a.querySelectorAll<HTMLElement>('.way-glass i')
  const show = (i: HTMLElement, n: number) => i.style.setProperty('--n', String(n))
  let n = 0
  show(now, 0)
  const timer = window.setInterval(() => {
    if (document.hidden || calm()) return
    n = (n + 1) % WORLDS
    show(next, n)
    const move = next.animate({ clipPath: ['circle(0%)', 'circle(75%)'] }, { duration: 700, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' })
    void move.finished.then(() => {
      show(now, n)
      move.cancel()
    }, () => {})
  }, STAYS * 1000)
  return () => window.clearInterval(timer)
}

/**
 * On a shelf of its own after the others, for the picker, where that is the way in. It is no show, so it has no star; what
 * it has is the ball. The stylesheet keeps the shelf in view at the foot of the list, however far down that is.
 */
export function onTheShelf(): ListboxItem[] {
  if (wayIn().way !== 'shelf') return []
  const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  mark.setAttribute('viewBox', '0 0 24 24')
  mark.setAttribute('class', 'way-mark')
  mark.innerHTML = '<circle cx="12" cy="12" r="11" />'
  return [{ value: MULTIVERSE, label: 'Blue Ball Multiverse', aside: 'Goldberg Variations', group: 'Endless', mark }]
}
