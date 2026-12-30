import '../../../../src/ui/styles.css'
import { registerMode } from '../../../../src/ui/mode-host'
import { modeFromPath } from '../../../../src/ui/mode-path'
import { chips } from '../../../../src/ui/player'
import { el, type Shell } from '../../../../src/ui/shell'

/**
 * The entry: the Playground, which has two sides, and a way to swap between them at the head of its player (M).
 *
 * The **machines** (`machines.ts`) are the first of them. This is where pieces and worlds wait to be let into
 * Machine: new pieces for the four worlds, pieces a craft pass took out and
 * that are kept where they can still be watched, and worlds that are not in
 * the loop yet. It is Machine's own stage and sheet over a different set of
 * worlds, so whatever is approved here looks in Machine exactly as it did
 * here. It has three views, and the sheet is the ground floor: the **sheet** of every
 * staged piece, a band a shelf; a **piece** alone between two portals
 * (`?solo=<piece>&world=<shelf>`); and a shelf run as a **world**, the
 * camera on the ball, a machine built from nothing but what is staged
 * there (`?world=<shelf>`). Escape, the way-back button, the player's
 * button and the browser's Back all come back down to the sheet.
 *
 * The **Multiverse** (`?view=multiverse`, `multiverse.ts`) is the same three views of what Blue Ball Multiverse is
 * made of: a sheet of its contraptions, a band a world; one of them alone; and a whole world run.
 *
 * Nothing staged is fetched until it is asked for. Each shelf is a chunk of
 * its own: a link to one piece or one world loads that shelf and mounts it,
 * and the rest follow behind it; the sheet waits for them all. And neither side
 * fetches the other: each is a chunk, with all that only it draws with.
 */

type Side = 'machines' | 'multiverse'
/** Whose the address is, if it is the Playground's. */
const sideOf = (): Side | null =>
  modeFromPath(location.pathname) !== 'playground' ? null : new URLSearchParams(location.search).get('view') === 'multiverse' ? 'multiverse' : 'machines'

/** What a side is given to stand on: it fills the stage and the player, and returns what stops it. */
export interface Ground {
  shell: Shell
  stage: HTMLElement
  /** The way over to the other side, for the head of the player. */
  swap: HTMLElement
  /** Whether the address is still this side's: a step back may be to the other, or out of the Playground. */
  mine(): boolean
  /** A word on the stage while there is nothing else on it. */
  say(state: 'loading' | 'failed' | null): void
  /** What its sheet was scrolled to, across a visit to the other side. */
  kept: { scroll: number }
}

/** One visit. The chrome is already up; this puts a side on it, and the return stops it. */
export function start(shell: Shell): () => void {
  const stage = document.getElementById('stage')!
  const kept: Record<Side, { scroll: number }> = { machines: { scroll: 0 }, multiverse: { scroll: 0 } }
  /** The side that is on, the one on its way, and the address each was left at. */
  let on: Side | null = null
  let coming: Side = sideOf() ?? 'machines'
  const left: Partial<Record<Side, string>> = {}
  let stop = (): void => {}
  let alive = true

  /** The sides whose code has come: an `import` of a side that has takes a frame or two over it all the same. */
  const here: Partial<Record<Side, (on: Ground) => () => void>> = {}
  const fetched = async (side: Side) =>
    (here[side] = side === 'machines' ? (await import('./machines')).machines : (await import('./multiverse')).multiverse)

  // While a side's code is on its way, or when it would not come, the stage says so, as Shows' does: the player
  // starts away, and a blank stage reads as broken. It is tried again by a reload, since the browser keeps
  // a module that would not fetch as failed for the life of the page. The address is the view.
  const words = el('span')
  const reload = el('button', { type: 'button' }, ['Reload'])
  reload.addEventListener('click', () => location.reload())
  const note = el('div', { class: 'stage-note', role: 'status' }, [words, reload])
  note.hidden = true
  stage.append(note)
  const say = (state: 'loading' | 'failed' | null): void => {
    const what = coming === 'machines' ? 'The Playground' : 'The Multiverse'
    note.hidden = state === null
    note.classList.toggle('bad', state === 'failed')
    words.textContent = state === 'failed' ? `${what} would not load.` : `Loading ${what[0].toLowerCase()}${what.slice(1)}…`
    reload.hidden = state !== 'failed'
  }

  const swap = chips<Side>('Playground', ['machines', 'multiverse'], (s) => (s === 'machines' ? 'Machines' : 'Multiverse'), (s) => go(s))
  // The other side's code sets off as the pointer comes to the swap, and has a head start on the click.
  swap.node.addEventListener('pointerenter', () => {
    const other = coming === 'machines' ? 'multiverse' : 'machines'
    if (!here[other]) void fetched(other).catch(() => {})
  })
  swap.buttons.forEach((b, i) => (b.title = `${['The machines waiting to join Machine', 'The contraptions of Blue Ball Multiverse'][i]} (M)`))

  /** Over to a side: a step in the history, as a tab is, so Back is the way back; and it is as it was left. */
  function go(side: Side): void {
    if (side === coming) return
    // The address is that of the side on its way, as soon as there is one.
    if (on === coming) left[on] = location.search
    history.pushState(null, '', left[side] ?? (side === 'multiverse' ? '?view=multiverse' : location.pathname))
    void put(side)
  }

  async function put(side: Side): Promise<void> {
    coming = side
    swap.set(side)
    if (!on) say('loading')
    try {
      // What is on stays on while the other side's code comes in.
      const make = here[side] ?? (await fetched(side))
      if (!alive || coming !== side) return
      // Back before the other had come, if it ever did.
      if (on === side) return say(null)
      // Swapped by the keyboard, the keyboard is still on the swap, which has been put into the new player by then.
      const hand = swap.node.contains(document.activeElement)
      stop()
      shell.clear()
      stage.style.removeProperty('--paper')
      say(null)
      on = side
      stop = make({ shell, stage, swap: swap.node, mine: () => sideOf() === side, say, kept: kept[side] })
      if (hand) swap.buttons.find((b) => b.classList.contains('on'))?.focus()
    } catch (err) {
      if (!alive || coming !== side) return
      console.error(err)
      say('failed')
    }
  }

  // Back over to the other side is this listener's; within a side it is that side's, and to another mode the host's.
  const onPop = () => {
    const side = sideOf()
    if (alive && side && side !== coming) void put(side)
  }
  window.addEventListener('popstate', onPop)
  const onKey = (e: KeyboardEvent) => {
    if (!alive || e.key.toLowerCase() !== 'm' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (e.target instanceof HTMLInputElement) return
    go(coming === 'machines' ? 'multiverse' : 'machines')
  }
  window.addEventListener('keydown', onKey)
  void put(coming)

  return () => {
    alive = false
    window.removeEventListener('popstate', onPop)
    window.removeEventListener('keydown', onKey)
    stop()
  }
}

registerMode('playground', start)
