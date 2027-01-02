/**
 * The player, the same in every mode. From the top: what is on, which is also the way to pick another; anything only
 * this mode has to say; the clock, where there is one; and a row of round buttons, what runs the picture on the left and
 * what goes somewhere else on the right. The last button opens the mode's settings, in the same card and over the rest
 * of it, so nothing under the pointer moves.
 *
 * What a viewer reaches for while watching is in the row, with its key in its title. What is set once and left (the
 * speed, the seed, the size of a file) is behind that last button.
 *
 * The bar says the same as the card while the card is away: what is on, in the same words, and the same play button.
 */
import { cutThrough } from './cut'
import { ICON, el, icon, setOn, type Shell } from './shell'
import { SPEEDS, speedLabel } from './view'

/** A round button: a mark, with its name (and its key) for whoever asks. */
export function mark(paths: string[], name: string, press: () => void, key = ''): HTMLButtonElement {
  const b = el('button', { type: 'button', class: 'ib' }, [])
  remark(b, paths, name, key)
  b.addEventListener('click', press)
  return b
}

/** The mark each button has on it. */
const marked = new WeakMap<HTMLButtonElement, string[]>()

/** Another mark and name for a button whose job has changed. */
export function remark(b: HTMLButtonElement, paths: string[], name: string, key = ''): void {
  b.title = key ? `${name} (${key})` : name
  b.setAttribute('aria-label', name)
  // The same mark is left where it is: one swapped out between a press and its release would take the click with it.
  if (marked.get(b) === paths) return
  marked.set(b, paths)
  b.replaceChildren(icon(paths))
}

/** A button that is a word: something to do, among the settings. */
export function act(name: string, title: string, press: () => void): HTMLButtonElement {
  const b = el('button', { type: 'button', class: 'act', title }, [name])
  b.addEventListener('click', press)
  return b
}

/** The word a button says for a moment once it has done it. */
export function said(b: HTMLButtonElement, word: string): void {
  const before = b.dataset.word ?? b.textContent ?? ''
  b.dataset.word = before
  b.textContent = word
  window.clearTimeout(Number(b.dataset.back))
  b.dataset.back = String(window.setTimeout(() => {
    b.textContent = before
    delete b.dataset.word
  }, 1200))
}

/**
 * The seed, for a mode whose piece is made from one: to read, to type another, and to copy as a link to what is on.
 * The way to a new one is the die in the row.
 */
export function seedRow(seed: () => string, plant: (next: string) => void, copyTitle: string): { node: HTMLElement; sync(): void } {
  const input = el('input', { type: 'text', class: 'seed', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Seed', value: seed() })
  input.addEventListener('change', () => {
    const next = input.value.trim()
    if (next && next !== seed()) plant(next)
    // An emptied field is not a seed: the piece keeps its own, and the field says it again.
    else if (!next) input.value = seed()
  })
  // Typing in the field is typing: its keys are not the mode's.
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur()
    if (e.key !== 'Escape') e.stopPropagation()
  })
  const copy = act('Copy link', copyTitle, () => void navigator.clipboard.writeText(location.href).then(() => said(copy, 'Copied'), () => said(copy, 'Not copied')))
  return {
    node: setting('Seed', el('div', { class: 'acts' }, [input, copy])),
    sync() {
      if (document.activeElement !== input) input.value = seed()
    },
  }
}

/**
 * The way back, on the stage itself. Every mode opens with its card away, so a view that could only be left from the
 * card, or by a key nobody was told about, would be a view that could not be left.
 */
export function crumb(stage: HTMLElement, back: () => void): { back: HTMLButtonElement; node: HTMLElement; say(where: string | null): void } {
  const word = el('span')
  const b = el('button', { type: 'button' }, [icon(ICON.back), word])
  b.addEventListener('click', back)
  const node = el('nav', { class: 'crumb', 'aria-label': 'The way back' }, [b])
  // As in the card: a clicked button must not keep the focus, or it swallows space.
  node.addEventListener('click', (e) => {
    if (e.detail > 0) (e.target as Element).closest('button')?.blur()
  })
  stage.append(node)
  return {
    back: b,
    node,
    say(where) {
      node.hidden = where === null
      if (where === null) return
      word.textContent = where
      b.title = `Back to ${where} (esc)`
    },
  }
}

export interface Chips<T> {
  node: HTMLElement
  buttons: HTMLButtonElement[]
  set(current: T): void
  disable(off: boolean): void
}

/** One of a few, side by side: the one that is on is lit. */
export function chips<T>(name: string, values: readonly T[], say: (v: T) => string, pick: (v: T) => void): Chips<T> {
  const buttons = values.map((v) => {
    const b = el('button', { type: 'button' }, [say(v)])
    b.addEventListener('click', () => pick(v))
    return b
  })
  return {
    node: el('div', { class: 'chips', role: 'group', 'aria-label': name }, buttons),
    buttons,
    set: (current) => buttons.forEach((b, i) => setOn(b, values[i] === current)),
    disable: (off) => buttons.forEach((b) => (b.disabled = off)),
  }
}

/** On or off, for something that is one or the other. */
export const toggle = (name: string, pick: (on: boolean) => void): Chips<boolean> => chips(name, [false, true], (on) => (on ? 'On' : 'Off'), pick)

/** The speeds every mode shares. */
export const speeds = (pick: (v: number) => void): Chips<number> => chips('Speed', SPEEDS, speedLabel, pick)

/** A line of the settings: what it is, what it comes to where that needs saying (`detail`), and the dial for it. */
export function setting(name: string, control: HTMLElement, detail?: HTMLElement): HTMLElement {
  return el('div', { class: 'setting' }, [el('span', {}, detail ? [`${name} `, detail] : [name]), control])
}

/** Several things to do on one line of the settings. */
export const acts = (...buttons: HTMLElement[]): HTMLElement => el('div', { class: 'acts' }, buttons)

/**
 * Where the camera stands: further out, and nearer in. `stops` are the places it can stand, furthest first; at either
 * end the button that would go past it is off.
 */
export function camera<T>(
  stops: readonly { at: T; title: string }[],
  go: (at: T) => void,
): { out: HTMLButtonElement; in: HTMLButtonElement; set(at: T, off?: boolean): void } {
  let i = 0
  const step = (d: number) => () => {
    const to = stops[i + d]
    if (to) go(to.at)
  }
  const further = mark(ICON.further, 'Further out', step(-1))
  const nearer = mark(ICON.nearer, 'Nearer', step(1))
  return {
    out: further,
    in: nearer,
    set(at, off = false) {
      i = Math.max(0, stops.findIndex((s) => s.at === at))
      for (const [b, to] of [[further, stops[i - 1]], [nearer, stops[i + 1]]] as const) {
        b.disabled = off || !to
        if (!to) continue
        b.title = to.title
        b.setAttribute('aria-label', to.title.replace(/ \(.*\)$/, ''))
      }
    },
  }
}

export interface PlayerConfig {
  /** The play button, in the card and on the bar. */
  play(): void
  /** The key for it, as its title says it. */
  key: string
  /** The clock: moved by hand to a share of the whole, 0 to 1. Without it there is none. */
  seek?(share: number): void
  /** What the clock is the clock of, for a screen reader. */
  clock?: string
  /** What is under the title is worked at, not read (`about`): the settings fold it away, and it has the room back after. */
  bench?: boolean
}

export interface Player {
  /** Where the settings go, a line each (`setting`). */
  settings: HTMLElement
  /** The foot of them: who made the page. */
  foot: HTMLElement
  /** Over all the rest: which of a mode's players or views this is, for one that has several (the Playground, the Builder). */
  over: HTMLElement
  /** What is on: the name of it, or the list to pick it from. */
  title: HTMLElement
  /** Beside the title: the one before, the one after. */
  steps: HTMLElement
  /** Between what is on and the clock: whatever only this mode has to say. */
  about: HTMLElement
  /** The row: what runs the picture, and what goes somewhere else. The settings and Fullscreen end the second. */
  left: HTMLElement
  right: HTMLElement
  scrub: HTMLInputElement
  /**
   * What is on, in the words the bar says it in. `under` is what the card says beneath the title, where that is not the
   * same; `line` keeps it to one line there, for what changes as it runs, as the bar's own words always are.
   */
  say(title: string, sub: string, under?: Node | string, line?: boolean): void
  /** What has come of something, in a line of its own that is in sight whatever else is open; or nothing. */
  tell(text: string, bad?: boolean): void
  /** What a press of play will do now. */
  show(press: 'play' | 'pause' | 'stop', off?: boolean): void
  /** Where it is (`share`, 0 to 1), and the words either side of the bar. */
  at(share: number, now: string, whole: string): void
  /** Open the settings, or put them away. */
  open(on: boolean): void
  destroy(): void
}

const PRESS = { play: [ICON.play, 'Play'], pause: [ICON.pause, 'Pause'], stop: [ICON.stop, 'Stop'] } as const

export function createPlayer(shell: Shell, config: PlayerConfig): Player {
  const { root: card } = shell

  // What is on, twice: at the head of the card, and on the bar while the card is away.
  const tokens = [0, 1].map(() => {
    const b = el('button', { type: 'button', class: 'token' })
    b.addEventListener('click', config.play)
    return b
  })
  const over = el('div', { class: 'over' })
  const title = el('div', { class: 'title' })
  const under = el('div', { class: 'sub' })
  const steps = el('div', { class: 'steps' })
  const about = el('div', { class: config.bench ? 'about bench' : 'about' })
  const fold = el('div', { class: 'fold' }, [el('div', {}, [about])])
  const name = el('b')
  const sub = el('i')
  // The words on the bar are as good as its handle, for a pointer. The keyboard has the handle, or P.
  const what = el('div', { class: 'what' }, [name, sub])
  what.addEventListener('click', () => shell.toggle())
  shell.face.append(tokens[1], what)

  // The clock. A drag holds the thumb where the hand has it, whatever the show does meanwhile.
  const now = el('span', {}, ['0:00'])
  const whole = el('span', {}, ['0:00'])
  const scrub = el('input', { type: 'range', min: '0', max: '1000', step: '1', value: '0', 'aria-label': config.clock ?? 'Position' })
  let held = false
  const fill = () => scrub.style.setProperty('--p', `${Number(scrub.value) / 10}%`)
  scrub.addEventListener('input', () => {
    fill()
    config.seek?.(Number(scrub.value) / 1000)
  })
  scrub.addEventListener('pointerdown', () => (held = true))
  const letGo = () => (held = false)
  window.addEventListener('pointerup', letGo)
  // A touch that turns into a pan ends in a cancel, not an up: without this the bar stops following the show.
  window.addEventListener('pointercancel', letGo)
  guardWheel(scrub)

  // The settings. Out of reach of Tab until they are open.
  const settings = el('div')
  const foot = el('footer', { class: 'foot' }, [shell.byline])
  const list = el('div', {}, [settings, foot])
  const drawer = el('div', { class: 'settings', id: 'settings', role: 'group', 'aria-label': 'Settings' }, [list])
  drawer.inert = true
  const opener = mark(ICON.settings, 'Settings', () => open(!card.classList.contains('set')))
  opener.setAttribute('aria-expanded', 'false')
  opener.setAttribute('aria-controls', 'settings')
  // Opened from the keyboard, the settings are where the keyboard goes next. They are at their top already, and while
  // they are still opening a scroll to the first of them would end half past it.
  opener.addEventListener('click', (e) => {
    if (e.detail === 0 && card.classList.contains('set')) drawer.querySelector<HTMLElement>('input, button:not(:disabled), [tabindex="0"]')?.focus({ preventScroll: true })
  })
  /** Where there are more settings than there is room for, or more on the bench, it shows (`cut.ts`). */
  function fit(on: boolean): void {
    const part = on ? drawer : fold
    if (part === fold && !config.bench) return
    const box = part.firstElementChild as HTMLElement
    const { scrollTop } = box
    const was = card.classList.contains('set')
    // As it will stand once it is open, and not on the way there.
    card.classList.add('still')
    card.classList.toggle('set', on)
    part.style.maxHeight = ''
    const cut = cutThrough(box)
    if (cut) part.style.maxHeight = `${cut}px`
    box.scrollTop = scrollTop
    card.classList.toggle('set', was)
    void card.offsetHeight
    card.classList.remove('still')
  }
  // On the next frame: the shell watches the card's size too, and would be told of this change too late for this one.
  const refit = new ResizeObserver(() => requestAnimationFrame(() => fit(card.classList.contains('set'))))
  for (const part of [settings, about, document.body]) refit.observe(part)
  function open(on: boolean): void {
    if (!on && drawer.contains(document.activeElement)) opener.focus()
    if (on !== card.classList.contains('set')) fit(on)
    card.classList.toggle('set', on)
    opener.classList.toggle('on', on)
    opener.setAttribute('aria-expanded', String(on))
    drawer.inert = !on
    if (on) list.scrollTop = 0
  }
  // Escape puts away the last thing opened: a list first (`listbox.ts`), these next, and only then
  // whatever Escape is for in the mode.
  const onEscape = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !card.classList.contains('set')) return
    if (document.querySelector('.lb-trigger[aria-expanded="true"]')) return
    e.preventDefault()
    e.stopImmediatePropagation()
    open(false)
  }
  window.addEventListener('keydown', onEscape, true)
  // The card comes back as the player, not as the settings somebody was done with.
  shell.onAway = () => open(false)

  const left = el('div')
  const right = el('div')
  const ends = el('div', {}, [right, shell.fullscreen, opener])
  right.style.display = 'contents'
  const head = el('div', { class: 'lead' }, [tokens[0], el('div', { class: 'what' }, [title, under]), steps])
  const status = el('p', { class: 'status', role: 'status' })
  const clock = el('div', { class: 'clock' }, [now, scrub, whole])
  clock.hidden = !config.seek
  card.append(drawer, over, head, fold, status, clock, el('div', { class: 'deck' }, [left, ends]))

  let press = ''
  const player: Player = {
    settings,
    foot,
    over,
    title,
    steps,
    about,
    left,
    right,
    scrub,
    say(text, words, more, line = more === undefined) {
      name.textContent = text
      sub.textContent = words
      under.classList.toggle('line', line)
      if (more instanceof Node) under.replaceChildren(more)
      else under.textContent = more ?? words
    },
    tell(text, bad = false) {
      if (status.textContent !== text) status.textContent = text
      status.classList.toggle('bad', bad)
    },
    show(next, off = false) {
      for (const b of tokens) b.disabled = off
      if (next === press) return
      press = next
      const [paths, word] = PRESS[next]
      for (const b of tokens) {
        b.replaceChildren(icon(paths))
        b.title = `${word} (${config.key})`
        b.setAttribute('aria-label', word)
      }
    },
    at(share, from, to) {
      if (now.textContent !== from) now.textContent = from
      if (whole.textContent !== to) whole.textContent = to
      // Written only when the bar moves a step: a style written every frame is a style recalculated every frame.
      const step = String(Math.round(share * 1000))
      if (held || scrub.value === step) return
      scrub.value = step
      fill()
    },
    open,
    destroy() {
      window.removeEventListener('pointerup', letGo)
      window.removeEventListener('pointercancel', letGo)
      window.removeEventListener('keydown', onEscape, true)
      refit.disconnect()
      shell.onAway = null
      card.classList.remove('set')
    },
  }
  player.show('play')
  return player
}

/**
 * A wheel over a dial scrolls what the dial is in, and never turns it: a browser that edits ranges on the wheel wrecks
 * a piece you were only scrolling past. The scroll is passed on by hand, because stopping the edit stops it too.
 */
export function guardWheel(dial: HTMLElement): void {
  dial.addEventListener('wheel', (e) => {
    e.preventDefault()
    for (let n = dial.parentElement; n; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight || !/auto|scroll/.test(getComputedStyle(n).overflowY)) continue
      n.scrollBy({ top: e.deltaY })
      return
    }
  }, { passive: false })
}
