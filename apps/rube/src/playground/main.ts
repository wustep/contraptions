import '../../../../src/ui/styles.css'
import { webmMime } from '../../../../src/core/capture'
import { randomSeed } from '../../../../src/core/seed'
import { createListbox } from '../../../../src/ui/listbox'
import { registerMode } from '../../../../src/ui/mode-host'
import { modeFromPath } from '../../../../src/ui/mode-path'
import { act, acts, camera, chips, createPlayer, crumb, mark, remark, said, seedRow, setting, speeds } from '../../../../src/ui/player'
import { ICON, el, type Shell } from '../../../../src/ui/shell'
import { EXPORT_SCALES, loadView, saveView, timeText } from '../../../../src/ui/view'
import { catalogOrder, createCatalog, type Entry } from '../catalog'
import { createStage } from '../engine'
import { Show } from '../show'
import { SHELVES, loadShelf, loadShelves, type Shelf } from './staging'

/**
 * The entry: the Playground, which has two sides, and a way to swap between them at the head of its player (M).
 *
 * The **machines** are here. This is where pieces and worlds wait to be let into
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
 * fetches the other.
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
      const make = side === 'machines' ? machines : (await import('./multiverse')).multiverse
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

  // Back over to the other side is this listener's; within the machines it is theirs, and to another mode the host's.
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

/** The side with the machines. */
function machines({ shell, stage, swap, mine, say, kept }: Ground): () => void {
  let alive = true

type ViewName = 'sheet' | 'piece' | 'world'

let seed = randomSeed()
let solo: string | null = null
let world: string | null = null

function readUrl(): void {
  const params = new URLSearchParams(location.search)
  seed = params.get('seed') || randomSeed()
  const pin = params.get('world')
  world = pin && SHELVES.some((s) => s.name === pin) ? pin : null
  // A piece is watched on its shelf; without the shelf's name it is looked for once every shelf is in.
  solo = params.get('solo')
}
readUrl()

const viewName = (): ViewName => (solo ? 'piece' : world ? 'world' : 'sheet')

/** The piece the sheet was last left for. */
let lastPick: Entry | null = null

/* ------------------------------------------------------------------ shelves */

/** The shelves that are in, by name. */
const shelves = new Map<string, Shelf>()
let allIn = false
const everything = loadShelves().then((all) => {
  for (const s of all) shelves.set(s.world.name, s)
  allIn = true
  return all
})
/** The worlds on the sheet, in its order. */
const sheetWorlds = () => SHELVES.flatMap((s) => (shelves.has(s.name) ? [shelves.get(s.name)!.world] : []))
/** What is said of a staged piece. */
const stagedAs = (shelf: string | null, piece: string | null) => (shelf && piece ? shelves.get(shelf)?.staged[piece] ?? null : null)

/* ------------------------------------------------------------------ clock */

let speed = 1
let paused = false
let base = 0
let origin = performance.now()

const now = () => (paused ? base : base + ((performance.now() - origin) / 1000) * speed)
const seek = (t: number) => {
  base = Math.max(0, t)
  origin = performance.now()
}
const setPaused = (next: boolean) => {
  if (next === paused) return
  base = now()
  origin = performance.now()
  paused = next
  sync()
}
const setSpeed = (next: number) => {
  base = now()
  origin = performance.now()
  speed = next
  sync()
}

/* ------------------------------------------------------------------ url */

/** What a history entry remembers: whether it was opened from the sheet, so that Back is the way back. */
interface Step {
  opened: boolean
}
type Write = 'push' | 'replace' | 'keep'

function writeUrl(how: Write): void {
  const q = new URLSearchParams()
  q.set('seed', seed)
  if (solo) q.set('solo', solo)
  if (world) q.set('world', world)
  const url = `?${q.toString()}`
  if (how === 'push') history.pushState({ opened: true } satisfies Step, '', url)
  else history.replaceState(how === 'keep' ? history.state : ({ opened: false } satisfies Step), '', url)
}

/* ------------------------------------------------------------------ stage */

interface View {
  setOverview?(on: boolean): void
  scroll?(): number
  world?(): string | null
  savePng(filename: string, scale: number): void
  saveLoop?(filename: string, progress?: (done: number) => void): Promise<void>
  exportSize(scale: number): [number, number]
  destroy(): void
}

let overview = false
let show: Show | null = null
let view: View | null = null
/** Counts mounts, so a shelf that arrives after the view has moved on does not take the stage back. */
let mounting = 0

function mountNow(): void {
  view?.destroy()
  if (viewName() === 'sheet') {
    show = null
    const focus = lastPick
    lastPick = null
    view = createCatalog(stage, seed, { time: now }, (name, from) => pick(name, from), {
      worlds: sheetWorlds(),
      scroll: kept.scroll,
      focus,
      scope: 'THE PLAYGROUND · STAGED, NOT YET IN MACHINE',
    })
    return
  }
  show = new Show(seed, { solo, world })
  const s = createStage(stage, show, { time: now })
  s.setOverview(overview && !solo)
  view = s
}

/** Put the right thing on the stage, once the code it needs is in. */
function mount(): void {
  const ticket = ++mounting
  // A view already up stays up while the next one's shelf comes in; only a bare stage needs the word.
  if (!view) say('loading')
  const failed = (err: unknown): void => {
    if (!alive || ticket !== mounting) return
    console.error(err)
    say('failed')
  }
  const go = (): void => {
    if (!alive || ticket !== mounting) return
    say(null)
    // A piece named without its shelf, or on the wrong one: every shelf is in by now, so look for it.
    if (solo && !stagedAs(world, solo)) {
      const home = [...shelves.values()].find((s) => s.staged[solo!])
      if (home) world = home.world.name
      else solo = null
      writeUrl('keep')
    }
    mountNow()
    sync()
  }
  // A piece or a world on a named shelf needs that shelf and no other; the sheet needs them all.
  const named = viewName() !== 'sheet' && world ? loadShelf(world) : null
  if (!named) {
    everything.then(go, failed)
    return
  }
  named.then((s) => {
    shelves.set(s.world.name, s)
    if (!solo || s.staged[solo]) go()
    else everything.then(go, failed)
  }, failed)
}

function rebuild(how: Write = 'keep', at = 0): void {
  if (view?.scroll) kept.scroll = view.scroll()
  seek(at)
  writeUrl(how)
  mount()
}

function reroll(next = randomSeed()): void {
  seed = next
  rebuild()
}

/** From the sheet into one piece's world. */
function pick(name: string, from: string): void {
  const up = viewName() === 'sheet'
  solo = name
  world = from
  rebuild(up ? 'push' : 'keep')
}

/** A shelf run as a world: a machine built from what is staged there. */
function run(name: string): void {
  const up = viewName() === 'sheet'
  solo = null
  world = name
  rebuild(up ? 'push' : 'keep')
}

/** The piece being watched alone, as the sheet knows it. */
const soloEntry = (): Entry | null => (solo && world ? { name: solo, world } : null)

/** From one piece alone to the one before or after it on the sheet. */
function step(dir: 1 | -1): void {
  if (viewName() !== 'piece') return
  void everything.then(() => {
    if (!alive) return
    const order = catalogOrder(sheetWorlds())
    const here = soloEntry()
    const i = order.findIndex((e) => e.name === here?.name && e.world === here?.world)
    const next = order[(Math.max(0, i) + dir + order.length) % order.length]
    solo = next.name
    world = next.world
    rebuild()
  }, (err) => {
    // A shelf that would not come has no piece after this one: the stage says so, and the piece stays.
    if (!alive) return
    console.error(err)
    say('failed')
  })
}

/** The way back, to the sheet: the browser's Back when this view was opened from it, its place taken when not. */
function back(): void {
  if (viewName() === 'sheet') return
  if ((history.state as Step | null)?.opened) {
    history.back()
    return
  }
  lastPick = soloEntry()
  solo = null
  world = null
  rebuild('replace')
}

function setOverview(on: boolean): void {
  overview = on
  view?.setOverview?.(on && !solo)
  sync()
}

const onPop = () => {
  // A tab change is the host's, and the other side is `start`'s. This listener only walks the sheet.
  if (!alive || !mine()) return
  const left = soloEntry()
  const current = seed
  const from = viewName()
  readUrl()
  // Coming back down to the sheet keeps the seed in hand, as in Machine.
  if (viewName() === 'sheet' && from !== 'sheet') {
    seed = current
    lastPick = left
  }
  rebuild('keep')
}
window.addEventListener('popstate', onPop)

/* ------------------------------------------------------------------ the player */

const ui = createPlayer(shell, {
  key: 'space',
  clock: 'Position in this map',
  play: () => setPaused(!paused),
  seek(share) {
    if (!show) return
    const i = show.indexAt(now())
    setPaused(true)
    seek(show.begin(i) + share * show.universe(i).journey)
  },
})
ui.over.append(swap)

// The title is what is on the stage, and the list of what else could be: the sheet, and every shelf run as a world.
const SHEET = 'sheet'
const places = createListbox({
  label: 'On the stage',
  value: world ?? SHEET,
  items: [
    { value: SHEET, label: 'Everything staged' },
    ...SHELVES.map((s) => ({
      value: s.name,
      label: s.label,
      note: s.kind === 'world' ? 'A world not yet in the loop' : undefined,
      group: 'Run a shelf as a world',
    })),
  ],
  onChange: (name) => (name === SHEET ? back() : run(name)),
})
const piece = el('span')
ui.title.append(places.node, piece)

const prevWorld = () => {
  if (!show) return
  const here = show.at(now())
  const i = here.universe.index
  seek(show.begin(here.local > 2 ? i : Math.max(0, i - 1)))
}
const nextWorldNow = () => show && seek(show.begin(show.indexAt(now()) + 1))
// A piece alone steps piece to piece, and a world map to map.
const go = (dir: 1 | -1) => () => void (viewName() === 'piece' ? step(dir) : dir < 0 ? prevWorld() : nextWorldNow())
const prevBtn = mark(ICON.previous, 'Back', go(-1))
const nextBtn = mark(ICON.next, 'Next', go(1))
ui.steps.append(prevBtn, nextBtn)

const lens = camera(
  [{ at: true, title: 'Zoom out to the whole map (O)' }, { at: false, title: 'Follow the ball (O)' }],
  setOverview,
)
/** The shelf in hand as a world: the piece's own, or on the sheet the band under the pointer, or the one in view. */
const runHere = () => run(world ?? view?.world?.() ?? SHELVES[0].name)
const sheetBtn = mark(ICON.catalog, 'Back to everything staged', back, 'esc')
sheetBtn.classList.add('on')
const runBtn = mark(ICON.machine, 'Run this shelf as a world', runHere, 'W')
ui.left.append(lens.out, lens.in, sheetBtn, runBtn)
ui.right.append(mark(ICON.reroll, 'A new seed: new variants, new maps', () => reroll(), 'R'))

const seedLine = seedRow(() => seed, reroll, 'Copy a link to this view')
const speedChips = speeds(setSpeed)

// Saving: the same pair as Machine, the frame, and the map from cut to cut.
const dims = el('span')
let exportScale = loadView().exportScale
const scaleChips = chips('Size', EXPORT_SCALES, (v) => `${v}×`, (v) => {
  exportScale = v
  saveView({ ...loadView(), exportScale })
  sync()
})
const exportName = (): string => (solo ? `contraptions-playground-${solo}-${seed}` : world ? `contraptions-playground-${world}-${seed}` : `contraptions-playground-${seed}`)
const saveBtn = act('Picture', 'This frame as a PNG', () => {
  if (!view) return
  view.savePng(exportName(), exportScale)
  said(saveBtn, 'Saved')
})
const canWebm = webmMime() !== null
/** How much of the map has been recorded, 0 to 1, while it is. */
let recording: number | null = null
const saveLoopBtn = act('Loop', '', () => {
  const recorded = view
  if (recording !== null || !recorded?.saveLoop) return
  void (async () => {
    const wasPaused = paused
    const from = now()
    recording = 0
    setPaused(true)
    sync()
    try {
      await recorded.saveLoop!(exportName(), (done) => {
        recording = done
        sync()
      })
      recording = null
      sync()
      said(saveLoopBtn, 'Saved')
    } catch (err) {
      console.error(err)
      recording = null
      sync()
      said(saveLoopBtn, 'Failed')
    } finally {
      if (view === recorded) {
        seek(from)
        setPaused(wasPaused)
      }
    }
  })()
})
ui.settings.append(
  seedLine.node,
  setting('Speed', speedChips.node),
  setting('Size', scaleChips.node, dims),
  setting('Save', acts(saveBtn, saveLoopBtn)),
)

// What is said of a piece, or of a world: whatever only the Playground has to say.
const about = el('p')
ui.about.append(about)

// The way back, on the stage itself, as in Machine: the card starts away.
const wayBack = crumb(stage, back)
const besides = [
  mark(ICON.previous, 'The piece before', () => step(-1), '['),
  mark(ICON.next, 'The piece after', () => step(1), ']'),
]
wayBack.node.append(...besides)

/** A piece's name is the code's, so on the stage it is given its capital. */
const titled = (): string => (solo ? solo[0].toUpperCase() + solo.slice(1) : 'Everything staged')

function sync(): void {
  seedLine.sync()
  ui.show(paused ? 'play' : 'pause', recording !== null)
  speedChips.set(speed)
  lens.set(overview)
  const v = viewName()
  document.title = v === 'sheet' ? 'contraptions · playground' : `${solo ?? shelves.get(world!)?.world.label.toLowerCase() ?? world} · playground`
  wayBack.say(v === 'sheet' ? null : 'Playground')
  for (const b of besides) b.hidden = v !== 'piece'
  places.node.hidden = v === 'piece'
  piece.hidden = v !== 'piece'
  piece.textContent = titled()
  places.set(world ?? SHEET)
  ui.steps.hidden = ui.scrub.parentElement!.hidden = sheetBtn.hidden = saveLoopBtn.hidden = v === 'sheet'
  lens.out.hidden = lens.in.hidden = v !== 'world'
  runBtn.hidden = v === 'world'
  if (v === 'piece') {
    remark(prevBtn, ICON.previous, 'The piece before', '[')
    remark(nextBtn, ICON.next, 'The piece after', ']')
  } else {
    remark(prevBtn, ICON.previous, 'Back to the top of this map, then to the one before it', '\u21e7N')
    remark(nextBtn, ICON.next, 'Another map of the same shelf', 'N')
  }
  scaleChips.set(exportScale)
  saveBtn.disabled = recording !== null
  if (recording !== null) saveLoopBtn.textContent = `${Math.round(recording * 100)}%`
  else if (!saveLoopBtn.dataset.word) saveLoopBtn.textContent = 'Loop'
  saveLoopBtn.disabled = recording !== null || !canWebm
}

let lastSaid = ''
let lastPaper = ''
let lastDims = ''
let raf = 0
function tick(): void {
  if (!alive) return
  const v = viewName()
  const here = show && v !== 'sheet' ? show.at(now()) : null
  const u = here?.universe ?? null
  let line = ''
  let more = ''
  if (v === 'sheet') {
    const counts = [...shelves.values()].reduce((sum, s) => sum + Object.keys(s.staged).length, 0)
    line = allIn ? `${counts} pieces on ${shelves.size} shelves` : 'Loading the shelves…'
  } else if (v === 'piece') {
    const staged = stagedAs(world, solo)
    line = [u?.world.label, staged?.status].filter(Boolean).join(' · ')
    more = staged?.note ?? ''
  } else if (u) {
    line = `${u.theme.label} · ${u.taste} · ${here!.placed.piece.name}`
    more = `Map ${u.index + 1} · ${u.world.note}`
  }
  const title = v === 'world' ? u?.world.label ?? '' : titled()
  if (title + line + more !== lastSaid) {
    lastSaid = title + line + more
    ui.say(title, line)
    about.textContent = more
    about.hidden = !more
  }
  if (here && u) ui.at(here.local / u.journey, timeText(here.local, u.journey), timeText(u.journey, u.journey))
  if (view) {
    const size = view.exportSize(exportScale).join(' × ')
    if (size + u?.journey !== lastDims) {
      lastDims = size + u?.journey
      dims.textContent = size
      saveLoopBtn.title = !canWebm
        ? 'WebM export needs a browser that can record the canvas.'
        : u ? `WebM of this map, cut to cut: ${u.journey.toFixed(1)}s at the size it is on the screen` : ''
    }
  }
  const paper = u?.theme.bg ?? sheetWorlds()[0]?.themes[0].bg
  if (paper && paper !== lastPaper) {
    lastPaper = paper
    stage.style.setProperty('--paper', paper)
  }
  raf = requestAnimationFrame(tick)
}
raf = requestAnimationFrame(tick)

/* ------------------------------------------------------------------ keys */

/** Keys that turn something on or off, or go somewhere, which a held key must not keep doing (`onKey`). */
const HELD_ONCE = new Set([' ', 'o', 'c', 'p', 'w'])
const onKey = (e: KeyboardEvent) => {
  if (!alive) return
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const t = e.target
  if (t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return
  if (t instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return
  // A held toggle is one press: play, Overview, the sheet and the card do not strobe, and a held W does not start
  // its world over and over. Steps (R, N, the arrows) repeat.
  if (e.repeat && HELD_ONCE.has(e.key.toLowerCase())) {
    if (e.key === ' ') e.preventDefault()
    return
  }
  // N / n are deliberate opposites (previous / next map). Caps Lock must
  // not silence every other key.
  if (e.key === 'N') {
    if (viewName() === 'world') prevWorld()
    return
  }
  switch (e.key.toLowerCase()) {
    case ' ':
      e.preventDefault()
      setPaused(!paused)
      break
    case 'escape':
    case 'c':
      back()
      break
    case 'r':
      reroll()
      break
    case 'w':
      runHere()
      break
    case 'n':
      if (viewName() === 'world') nextWorldNow()
      break
    case 'o':
      if (viewName() === 'world') setOverview(!overview)
      break
    case '[':
      step(-1)
      break
    case ']':
      step(1)
      break
    case 'p':
      shell.toggle()
      break
    case 'arrowright':
      setPaused(true)
      seek(now() + (e.shiftKey ? 1 : 1 / 60))
      break
    case 'arrowleft':
      setPaused(true)
      seek(now() - (e.shiftKey ? 1 : 1 / 60))
      break
  }
}
window.addEventListener('keydown', onKey)

writeUrl('keep')
mount()
sync()

// Dev handle for scripted capture, as Machine's.
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).rube = {
    seek,
    now,
    setPaused,
    reroll,
    pick,
    run,
    step,
    back,
    togglePanel: () => shell.toggle(),
    show: () => show,
    shelves: () => shelves,
    canvas: () => stage.querySelector('canvas') as HTMLCanvasElement,
    setOverview,
  }
}

  return () => {
    alive = false
    cancelAnimationFrame(raf)
    if (view?.scroll) kept.scroll = view.scroll()
    window.removeEventListener('popstate', onPop)
    window.removeEventListener('keydown', onKey)
    ui.destroy()
    wayBack.node.remove()
    view?.destroy()
    if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).rube
  }
}

registerMode('playground', start)
