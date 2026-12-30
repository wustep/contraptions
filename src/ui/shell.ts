/**
 * The chrome the modes share: a bar at the foot of the stage, on its right, and the player that opens from it. It is
 * Blue Ball Multiverse's (`apps/rube/src/multiverse`): ink and white over whatever is on the stage, no shadows and no
 * borders but a hairline on a stage as dark as they are, and as little of it as will do.
 *
 * Closed, the bar is what is on, with its play button. Open, the player stands over it as a card, and the bar is the
 * mode switch. The two never move: the handle at the bar's end (or P) brings the card out and puts it away, and it is
 * in the same place either way, in every mode. Left alone with the card away, the bar goes too, and any movement
 * brings it back; it stays while a mode holds it (Shows, paused).
 *
 * The card floats over the stage, so nothing on the page is resized as it comes: the picture moves over to what is
 * left (`room`), on one damped curve. (Not a show's, which is composed for the whole stage and is played under the
 * card's corner.) A phone has no picture to spare, and there the stage ends where the card begins.
 *
 * Machine (the show, in the code), Explorations (the sandbox), Shows (Machine set to music), the Builder and the
 * Playground (where pieces and worlds wait to be let into Machine) fill the card, all from the same parts
 * (`player.ts`), so they read as one player with different things in it: what is on and the way to pick another, the
 * clock, a row of buttons, and the settings behind the last of them. A switch starts the mode afresh: it does not
 * carry a seed across. On four of them a tab click stays in this document: the address changes and the stage is
 * swapped, and the bar and the card's open or closed state are not built again. The links stay real addresses, so a
 * deep link, a modified click and the back button land where they always did. The Builder is still its own page, and
 * is off the switch for now.
 *
 * Every mode but the Builder opens with the card away, since there the piece leads; the Builder is worked from its
 * card and starts with it out. Once the card has been opened or closed, that choice is kept for the session.
 *
 * The backtick clears the stage of all of it for the piece alone, and the backtick again puts back exactly what was
 * there. Fullscreen (F, or its button in every player) takes the whole page rather than the stage alone.
 *
 * The switch is a tab a mode, each with its name, and after them Blue Ball Multiverse, a page by itself. The site's
 * name is not printed: it is the chrome's heading, for a screen reader. Theater (the ticked shows, the favourites to
 * begin with, shuffled, one after another) is not a tab: it is a way of watching Shows, so its door is on the Shows
 * player, and while it is on the Shows tab stays lit.
 */

import { room } from '../core/room'

export type ShellMode = 'machine' | 'explorations' | 'shows' | 'builder' | 'playground' | 'theater'

interface ModeLink {
  mode: ShellMode
  label: string
  path: string
}

export const MODE_LINKS: readonly ModeLink[] = [
  { mode: 'explorations', label: 'Explorations', path: '/explorations/' },
  { mode: 'machine', label: 'Machine', path: '/machine/' },
  // TODO: Builder is rough — re-enable when ready
  // { mode: 'builder', label: 'Builder', path: '/builder/' },
  { mode: 'playground', label: 'Playground', path: '/playground/' },
  { mode: 'shows', label: 'Shows', path: '/shows/' },
]

/** Modes with an address of their own and no tab: each is reached from inside another, whose tab it lights. */
export const HIDDEN_LINKS: readonly (ModeLink & { under: ShellMode })[] = [
  { mode: 'theater', label: 'Theater', path: '/theater/', under: 'shows' },
]

/**
 * The last tab on the switch, and not a mode: Blue Ball Multiverse is a page by itself, with none of this chrome round
 * it. So its tab is a plain link, and is never the one that is lit.
 */
export const MULTIVERSE_LINK = { label: 'Multiverse', path: '/multiverse/' } as const

/** The tab that is lit for a mode: its own, or the one it is reached from. */
export function tabOf(mode: ShellMode): ShellMode {
  return HIDDEN_LINKS.find((m) => m.mode === mode)?.under ?? mode
}

/**
 * Where the card lies across the foot of the stage and not at its side: a phone, or a small window held upright. The
 * stylesheet is told with the class `stacked`, and with `small` for the one below.
 */
export const STACKED = '(max-width: 599px), (max-width: 820px) and (orientation: portrait)'
/** A screen with no picture to spare for the card to float over, where the stage gives it up instead: a phone, either way up. */
export const SMALL = `${STACKED}, (max-height: 500px)`

export interface Shell {
  /** Light the tab for `mode`. The chrome stays; only the mark moves. */
  setMode(mode: ShellMode): void
  /** The card, which a mode fills with its player (`player.ts`). It scrolls inside itself when the window is short. */
  root: HTMLElement
  /** The bar while the card is away: what is on, and its play button. */
  face: HTMLElement
  /** Empty the card and the bar for the next mode. The switch, the handle and what follows a player stay. */
  clear(): void
  /** Put the card away, or bring it back. */
  toggle(): void
  hidden(): boolean
  /**
   * Put the card out or away for the mode's own reasons (Shows on a phone: away while a show plays), without
   * taking the keyboard and without writing it into the session's choice.
   */
  setPanel(open: boolean): void
  /** Keep the bar on the stage however long it is left alone (Shows, while a show is paused). */
  hold(on: boolean): void
  /** Told as the card is put away. */
  onAway: (() => void) | null
  /** Clear the stage of every piece of chrome, or put it all back as it was. */
  toggleBare(): void
  /** Go to another mode from inside this one (Shows into Theater, and back), as a tab click would. */
  go(mode: ShellMode, href: string): void
  /** Fullscreen, for the end of a player's row: the same in every mode, so it is the chrome's. */
  fullscreen: HTMLButtonElement
  /** Who made it, and the source: the last line of every player's settings. */
  byline: HTMLElement
}

/**
 * When set, a plain click on a mode tab stays on this document. The host
 * swaps the mode and the address; the chrome is not built again. A modified
 * click still opens the link. Unset, on the Builder, a click is a new page.
 */
let clientGo: ((mode: ShellMode, href: string) => void) | null = null

export function clientNavigation(go: (mode: ShellMode, href: string) => void): void {
  clientGo = go
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v
    else node.setAttribute(k, v)
  }
  for (const c of children) node.append(c)
  return node
}

/**
 * The marks, on a 24 by 24 grid: the Multiverse's hand, a 2px line with round ends. The few that are a shape rather
 * than a line are filled (`SOLID`).
 */
export const ICON = {
  play: ['M8.5 6.5v11l9-5.5z'],
  pause: ['M9 6.5v11M15 6.5v11'],
  stop: ['M7.5 7.5h9v9h-9z'],
  // Round again, for a piece that loops; and the two ways to step from one to the next, the first of them the way back
  // to the top of a show.
  again: ['M5 12a7 7 0 1 0 2.3-5.2M5 5v4h4'],
  previous: ['M7 6.5v11', 'M18 6.5v11L10 12z'],
  next: ['M17 6.5v11', 'M6 6.5v11l8-5.5z'],
  sound: ['M5 10v4h3l4.5 3.5v-11L8 10z', 'M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10'],
  muted: ['M5 10v4h3l4.5 3.5v-11L8 10z', 'M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10', 'M4 4l16 16'],
  nearer: ['M6 12h12M12 6v12'],
  further: ['M6 12h12'],
  // Four corners going out to the edges, and the same four drawn back in.
  fullscreen: ['M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4'],
  windowed: ['M9 5v4H5M19 9h-4V5M15 19v-4h4M5 15h4v4'],
  settings: ['M5 8h6.5M17.5 8H19M5 16h1.5M12.5 16H19', 'M14.5 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM9.5 13.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
  // Theater is the shows shuffled, one after another, and that has a mark everybody knows.
  theater: ['M4 7h3.2c1.2 0 2.2.6 2.9 1.5l3.8 6.9c.6 1 1.7 1.6 2.9 1.6H20', 'M4 17h3.2c1.2 0 2.2-.6 2.9-1.6l.4-.6M13.4 9.3l.5-.8C14.5 7.6 15.6 7 16.8 7H20', 'M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5'],
  // The sheet of every piece: the Multiverse's own mark for all its worlds.
  catalog: ['M5 7h6v4H5zM13 7h6v4h-6zM5 13h6v4H5zM13 13h6v4h-6z'],
  grid: ['M5 5h14v14H5zM5 12h14M12 5v14'],
  undo: ['M8.5 6.5 4.5 10.5l4 4', 'M5 10.5h9.5a4.5 4.5 0 0 1 0 9H10'],
  // A die for another throw of the seed, and a pair for everything at once.
  reroll: ['M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01'],
  everything: ['M12.2 8.5h5.3a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5H10a1.5 1.5 0 0 1-1.5-1.5v-5.3', 'M5 6.5A1.5 1.5 0 0 1 6.5 5H11a1.5 1.5 0 0 1 1.5 1.5V11a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 11z', 'M8.75 8.75h.01M12.2 15.5h.01M15.8 12h.01'],
  back: ['M14 6.5 8.5 12l5.5 5.5'],
  up: ['M6.5 14.5 12 9l5.5 5.5'],
  // A favourite.
  star: ['M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6-4.4-4.2 6-.8z'],
  // The modes, as their tab icons have them (`public/icons`). A ball in the bend of a rail; four shapes; a ball on a
  // seesaw; two notes; a hammer; and the blue ball itself.
  machine: ['M17.5 4.5h-5.8a7.5 7.5 0 0 0 0 15h8.8', 'M15.5 9.3a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6z'],
  explorations: ['M4.5 4.5h5.5v5.5H4.5z', 'M16.75 4.5a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5z', 'M7.25 13.7 10.3 19.3H4.2z', 'M16.75 13.5l3.2 3.2-3.2 3.2-3.2-3.2z'],
  playground: ['M7 3.7a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z', 'M3.5 11.5l17 4.5', 'M12 13.8 8.5 20h7z'],
  shows: ['M9.5 17V6.5L19 4.5V15', 'M7 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM16.5 12.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
  builder: ['M4 5h9.5l5.5 4-2.5 2.5L13.5 9H4z', 'M7.5 9h3.5v11H7.5z'],
  multiverse: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M7.8 13.6c2.9 1.2 6.3.2 8.4-2.5'],
}

/** Drawn filled. */
const SOLID: ReadonlySet<string[]> = new Set([ICON.play, ICON.stop, ICON.star])

export function icon(paths: string[]): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  if (SOLID.has(paths)) svg.classList.add('solid')
  for (const d of paths) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    svg.append(path)
  }
  return svg
}

/**
 * A button's on/off, said twice: lit for the eye (`.on`), and pressed for a
 * screen reader, which cannot see the light. For a button whose label stays
 * the same either way; one that changes its words says it there.
 */
export function setOn(b: HTMLElement, on: boolean): void {
  b.classList.toggle('on', on)
  b.setAttribute('aria-pressed', String(on))
}

/** Credit sits at the foot of Explorations' settings, whose grids are the ones it is owed for: present, never competing. */
export function credit(): HTMLElement {
  return el('a', {
    href: 'https://x.com/okazz_/status/2090999902805393607',
    target: '_blank',
    rel: 'noreferrer',
  }, ['Heavily inspired by Okazz'])
}

/** A quiet byline, with the source beside it. External, so it leaves the page the way the Okazz credit does. */
function byline(): HTMLElement {
  return el('p', {}, [
    'Built by ',
    el('a', {
      href: 'https://wustep.me',
      target: '_blank',
      rel: 'noreferrer',
    }, ['Stephen Wu']),
    ' · ',
    el('a', {
      href: 'https://github.com/wustep/contraptions',
      target: '_blank',
      rel: 'noreferrer',
    }, ['GitHub']),
  ])
}

/** Safari before 16.4 has element fullscreen only under its own prefix. */
type Prefixed = { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void; webkitRequestFullscreen?: () => void }

const fullscreenOn = (): boolean => !!(document.fullscreenElement ?? (document as Prefixed).webkitFullscreenElement)

/** False on an iPhone, which lets only a video go fullscreen: there is no button to offer. */
const canFullscreen = (): boolean => !!(document.fullscreenEnabled || (document.documentElement as Prefixed).webkitRequestFullscreen)

function toggleFullscreen(): void {
  const doc = document as Prefixed
  const page = document.documentElement as Prefixed
  if (fullscreenOn()) {
    if (document.exitFullscreen) void document.exitFullscreen().catch(() => {})
    else doc.webkitExitFullscreen?.()
    return
  }
  // Refused (not from a gesture, or a frame that does not allow it): the page stays as it is.
  if (document.documentElement.requestFullscreen) void document.documentElement.requestFullscreen().catch(() => {})
  else page.webkitRequestFullscreen?.()
}

/**
 * How long the bar stands over a picture nobody is touching, in ms: on a page just opened; after a mouse, which has only to
 * move again to have it back; after a finger, which has to know to; and once the mouse has gone out of the window.
 */
const STANDS = { opened: 3200, mouse: 2000, finger: 4500, gone: 400 }
/** Between the card and the picture beside it, in px. */
const GAP = 14
/** Open or closed, kept for the session so a mode switch does not slam the card. */
const PANEL_STORE = 'contraptions:panel'

function panelPref(): boolean | null {
  try {
    const v = sessionStorage.getItem(PANEL_STORE)
    if (v === '1') return true
    if (v === '0') return false
  } catch {
    // Private mode, or a host without sessionStorage.
  }
  return null
}

function rememberPanel(open: boolean): void {
  try {
    sessionStorage.setItem(PANEL_STORE, open ? '1' : '0')
  } catch {
    // Best effort: a missing store still leaves this page as the user set it.
  }
}

export function createShell(root: HTMLElement, mode: ShellMode): Shell {
  const page = document.body.classList
  // Mouse clicks leave a button focused, and a focused button swallows the
  // space shortcut; the clock, a dial or a tick box, every key there is.
  // Keyboard activation reports detail 0 and keeps focus.
  // The click may land on an icon inside the button, and play's is gone from it by now: the path still has them both.
  const clicked = (n: EventTarget): n is HTMLElement => n instanceof HTMLElement && n.matches('button, input[type="range"], input[type="checkbox"]')
  root.addEventListener('click', (e) => {
    if (e.detail > 0) e.composedPath().find(clicked)?.blur()
  })
  // A finger focusing a control scrolls the visual viewport to it, which on a
  // phone pans the whole page. Mouse already blurs on click; keep that path.
  // Keyboard still tabs in.
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return
    if (!(e.target instanceof Element)) return
    if (!e.target.closest('button, a.mode-tab, .lb-trigger')) return
    e.preventDefault()
    // It is done all the same with whatever was being typed in, as a click elsewhere is.
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
  })

  const isOpen = () => !page.contains('hide-panel')

  // The mode switch: a tab a mode, each with its name under its mark, the one
  // you are on lit. Real links, so the address is the mode and the back button
  // undoes a switch. On the four modes a plain click is handled here and the
  // page does not reload; a modified click still navigates.
  const makeTab = (label: string, path: string, mark: string[]) => {
    const a = el('a', { href: path, class: 'mode-tab' }, [icon(mark), el('span', {}, [label])])
    // Remember before the page changes, so a real navigation, and Back from one, opens as this one stood.
    a.addEventListener('click', () => rememberPanel(isOpen()))
    return a
  }
  let currentMode = mode
  const makeLink = (m: ModeLink) => {
    const a = makeTab(m.label, m.path, ICON[m.mode])
    a.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      // The tab you are on is a label, not a reload. Lit for a mode reached from it (Theater), it is the way back.
      if (m.mode === currentMode) {
        e.preventDefault()
        return
      }
      if (!clientGo) return
      e.preventDefault()
      clientGo(m.mode, a.href)
    })
    return { m, a }
  }
  const links = MODE_LINKS.map(makeLink)
  const setMode = (next: ShellMode) => {
    currentMode = next
    for (const { m, a } of links) {
      const on = m.mode === tabOf(next)
      a.classList.toggle('on', on)
      a.classList.toggle('back', on && m.mode !== next)
      if (on) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    }
  }
  setMode(mode)
  const multiverse = makeTab(MULTIVERSE_LINK.label, MULTIVERSE_LINK.path, ICON.multiverse)
  multiverse.classList.add('ball')
  const switcher = el('nav', { class: 'mode-switch', 'aria-label': 'Mode' }, [...links.map((l) => l.a), multiverse])

  // Fullscreen: every player ends its row with it. It follows whatever changed it: the button, F, Esc, or the
  // browser's own exit.
  const fsBtn = el('button', { type: 'button', class: 'ib' })
  const syncFullscreen = () => {
    const on = fullscreenOn()
    setOn(fsBtn, on)
    fsBtn.title = on ? 'Leave fullscreen (F)' : 'Fullscreen (F)'
    fsBtn.setAttribute('aria-label', on ? 'Leave fullscreen' : 'Fullscreen')
    fsBtn.replaceChildren(icon(on ? ICON.windowed : ICON.fullscreen))
  }
  fsBtn.addEventListener('click', toggleFullscreen)
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('webkitfullscreenchange', syncFullscreen)
  fsBtn.hidden = !canFullscreen()
  syncFullscreen()

  // The bar comes first, so Tab goes from the handle into the card it brought out. The site's name is its heading,
  // and only a screen reader is told it: the pages have no other.
  const face = el('div', { class: 'face' })
  const handle = el('button', { type: 'button', class: 'ib panel-handle', 'aria-label': 'Player', 'aria-controls': 'player' }, [icon(ICON.up)])
  const bar = el('header', { class: 'panel-head' }, [el('h1', {}, ['contraptions']), face, switcher, handle])
  const card = el('section', { id: 'player', class: 'player', 'aria-label': 'Player' })
  root.append(bar, card)

  // What the player takes of the stage. On a large window the card floats over it, and what is painted there moves
  // over (`room`); on a small one the stage ends where the card begins (the stylesheet, by --room-r and --room-b). It
  // goes to where it should be on one damped curve, from wherever it is.
  const stacked = window.matchMedia(STACKED)
  const small = window.matchMedia(SMALL)
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  const given = { right: 0, bottom: 0, foot: 0 }
  const aim = (): typeof given => {
    if (page.contains('bare')) return { right: 0, bottom: 0, foot: 0 }
    const { clientWidth: W, clientHeight: H } = document.documentElement
    if (!isOpen()) return { right: 0, bottom: 0, foot: H - bar.offsetTop + 6 }
    // The card's own place, which its slide in does not move. Across the foot of a phone the two are one sheet.
    if (stacked.matches) return { right: 0, bottom: H - card.offsetTop + 4, foot: 0 }
    return { right: W - card.offsetLeft + GAP, bottom: 0, foot: small.matches ? 0 : H - card.offsetTop + 6 }
  }
  let easing = 0
  let easedAt = 0
  const give = () => {
    room.right = small.matches ? 0 : given.right
    room.foot = given.foot
    const { style } = document.documentElement
    style.setProperty('--room-r', `${given.right.toFixed(1)}px`)
    style.setProperty('--room-b', `${given.bottom.toFixed(1)}px`)
  }
  const ease = (now: number) => {
    const to = aim()
    const share = still.matches || page.contains('panel-still') ? 1 : 1 - Math.exp(-Math.min(50, now - easedAt) / 80)
    easedAt = now
    easing = 0
    for (const side of ['right', 'bottom', 'foot'] as const) {
      const left = to[side] - given[side]
      given[side] = Math.abs(left) < 0.5 ? to[side] : given[side] + left * share
      if (given[side] !== to[side] && !easing) easing = requestAnimationFrame(ease)
    }
    give()
  }
  const settle = () => {
    if (easing) return
    easedAt = performance.now()
    easing = requestAnimationFrame(ease)
  }
  // The card is as tall as what is in it, and on a phone the picture has the rest.
  new ResizeObserver(settle).observe(card)
  window.addEventListener('resize', settle)
  const shape = () => {
    page.toggle('stacked', stacked.matches)
    page.toggle('small', small.matches)
    settle()
  }
  stacked.addEventListener('change', shape)
  small.addEventListener('change', shape)
  shape()

  // Left alone over a picture, the bar goes, and the pointer with it. Not while it is wanted: the card out, a mode
  // holding it, the mouse resting on it or the keyboard in it.
  const hovers = window.matchMedia('(hover: hover)')
  let held = false
  let leaving = 0
  /** Whether the mouse has gone out of the window, which the last thing it was on may not know. */
  let gone = false
  const leave = (after: number) => {
    window.clearTimeout(leaving)
    leaving = window.setTimeout(() => {
      const wanted = isOpen() || held || bar.querySelector(':focus-visible') || (hovers.matches && !gone && bar.matches(':hover'))
      page.toggle('idle', page.contains('bare') || !wanted)
    }, after)
  }
  const stand = (mouse: number) => {
    page.remove('idle')
    leave(hovers.matches ? mouse : STANDS.finger)
  }
  const wake = () => stand(STANDS.mouse)
  // A browser reports a pointer that has not moved when what is under it has: only a move is a move.
  let at = ''
  window.addEventListener('pointermove', (e) => {
    const here = `${e.screenX},${e.screenY}`
    if (here === at) return
    at = here
    gone = false
    wake()
  })
  // The bar is in a corner, so the way off it is as often as not out of the window: and that is no move.
  document.documentElement.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return
    gone = true
    leave(STANDS.gone)
  })
  for (const kind of ['pointerdown', 'keydown', 'focusin'] as const) window.addEventListener(kind, wake, { passive: true, capture: true })

  const syncHandle = () => {
    const open = isOpen()
    handle.setAttribute('aria-expanded', String(open))
    handle.title = open ? 'Put the player away (P)' : 'Bring out the player (P)'
    settle()
    wake()
  }
  /** What has just left the screen gives up the keyboard. The handle never has, so a handle reached with Tab keeps it. */
  const letGo = () => {
    const gone = isOpen() ? [face] : [card, switcher]
    const focused = document.activeElement
    if (focused instanceof HTMLElement && gone.some((n) => n.contains(focused))) focused.blur()
  }

  const put = (open: boolean) => {
    page.toggle('hide-panel', !open)
    syncHandle()
    letGo()
    if (!open) shell.onAway?.()
  }
  const toggle = () => {
    // Asking for the card from a bare stage is asking for the card.
    const open = page.contains('bare') || !isOpen()
    page.remove('bare')
    rememberPanel(open)
    put(open)
  }
  handle.addEventListener('click', toggle)

  // Bare is laid over the card's own state rather than written into it, so
  // leaving it lands where it was entered from: card out, or bar alone.
  const toggleBare = () => {
    const bare = page.toggle('bare')
    settle()
    wake()
    // Nothing that has just left the screen keeps the keyboard.
    if (bare && document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }
  // Here and not in each mode's key map: the keys mean the same thing in all of them.
  window.addEventListener('keydown', (e) => {
    // A held key is one press: it does not strobe the chrome.
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    const t = e.target
    if (t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return
    if (e.key === '`') {
      e.preventDefault()
      toggleBare()
    } else if ((e.key === 'f' || e.key === 'F') && canFullscreen()) {
      e.preventDefault()
      toggleFullscreen()
    }
  })

  // The piece leads: Machine, Explorations, Shows and the Playground open with
  // the card away, unless this session already chose. Set here rather than
  // through toggle so nothing is focused on load. The pages set the class in
  // their markup too, so the first paint is already without it; this covers
  // any host that did not. The Builder is nothing without its card, and opens
  // with it out until the session says otherwise. A page opens as it stands:
  // the slide is for a change, not for arriving.
  page.add('panel-still')
  requestAnimationFrame(() => requestAnimationFrame(() => page.remove('panel-still')))
  const pref = panelPref()
  page.toggle('hide-panel', pref === null ? mode !== 'builder' : !pref)
  syncHandle()
  // A bar that goes has to be seen once to be looked for, and it is not seen in a tab that nobody has turned to yet.
  const greet = () => stand(STANDS.opened)
  greet()
  if (document.visibilityState !== 'visible') document.addEventListener('visibilitychange', greet, { once: true })

  const shell: Shell = {
    root: card,
    face,
    onAway: null,
    clear() {
      card.replaceChildren()
      face.replaceChildren()
      card.scrollTop = 0
    },
    setMode,
    toggle,
    hidden: () => !isOpen(),
    setPanel(open) {
      // A phone puts the card away as a show starts (`player.ts`); a Play pressed in it kept focus on a hidden button,
      // which the next Space pressed again (`letGo`).
      if (!page.contains('bare') && open !== isOpen()) put(open)
    },
    hold(on) {
      if (on === held) return
      held = on
      wake()
    },
    toggleBare,
    go(next, href) {
      rememberPanel(isOpen())
      if (clientGo) clientGo(next, href)
      else location.assign(href)
    },
    fullscreen: fsBtn,
    byline: byline(),
  }
  return shell
}
