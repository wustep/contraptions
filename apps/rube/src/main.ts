import '../../../src/ui/styles.css'
import { randomSeed } from '../../../src/core/seed'
import { registerMode } from '../../../src/ui/mode-host'
import { modeFromPath } from '../../../src/ui/mode-path'
import { ICON, el, setOn, type Shell } from '../../../src/ui/shell'
import { act, acts, camera, chips, createPlayer, crumb, mark, remark, said, seedRow, setting, speeds, toggle } from '../../../src/ui/player'
import { createListbox } from '../../../src/ui/listbox'
import { webmMime } from '../../../src/core/capture'
import { EXPORT_SCALES, loadView, saveView, timeText } from '../../../src/ui/view'
import { folderBuilds } from './builder/discover'
import { installBuilds } from './builder/registry'
import { catalogOrder, createCatalog, type Entry } from './catalog'
import { createStage } from './engine'
import { Show } from './show'
import { WORLDS, builtWorlds, nextWorld, worldByName } from './worlds'

/**
 * The entry: Machine mode. A seed in the URL, the canvas filling the
 * window, and the player every mode shares (`src/ui/player.ts`) over it.
 * The title is the world the ball is in, and the way to another; under it
 * the palette, the taste and the piece in hand; the clock runs over the one
 * world. In the row, the show again from the top, the camera, the catalog
 * and another seed. In the settings, the seed itself, whether to stay in
 * this world, the speed, and Save: the frame as a PNG, or the world the
 * ball is in as a WebM. `P` puts the player away for the show alone.
 * `?catalog=1` opens the sheet of every piece instead of the show;
 * `?solo=<piece>` shows one piece's worlds; `?world=<name>` keeps the show
 * in one world instead of going round the loop. Builds — worlds made in the
 * Builder, from `apps/rube/builds/` and from this browser — are registered
 * before the URL is read, so a link may name one; they stand beside the loop
 * and are visited by pinning.
 *
 * The three views are a stack — the machine, the catalog over it, a piece
 * alone over that — and there is one way back down it, which every door
 * shares: Escape, the way-back button in the stage's corner, the player's
 * button and the browser's own Back all do the same thing and land in the
 * same place. Going up is a step in the history; the way back down is going
 * back in it. And a view is left the way it will be found again: the show
 * picks up where the ball was, the sheet opens where it was scrolled to with
 * the piece just watched lit.
 */

installBuilds(folderBuilds())

/** One visit. The chrome is already up; this fills the stage and the player, and the return stops it. */
export function start(shell: Shell): () => void {
  const stage = document.getElementById('stage')!
  let alive = true


let seed = randomSeed()
let solo: string | null = null
let world: string | null = null
let catalogOn = false

function readUrl(): void {
  const params = new URLSearchParams(location.search)
  seed = params.get('seed') || randomSeed()
  catalogOn = params.get('catalog') === '1'
  // The catalog is a sheet of every piece; it never narrows to one.
  solo = catalogOn ? null : params.get('solo')
  const pin = params.get('world')
  world = pin && worldByName(pin) ? pin : null
}
readUrl()

let show = new Show(seed, { solo, world })

/** The stack, bottom to top. */
const VIEWS = ['show', 'catalog', 'solo'] as const
type ViewName = (typeof VIEWS)[number]
const viewName = (): ViewName => (catalogOn ? 'catalog' : solo ? 'solo' : 'show')

/** Where the show was when the catalog was opened over it, so the way back lands there and not at the top. */
let resume: { seed: string; world: string | null; t: number } | null = null
/** Where the sheet was scrolled to when it was last left, and the piece it was left for. */
let sheetScroll = 0
let lastPick: Entry | null = null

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

/**
 * What a history entry remembers: whether it was opened from the view under
 * it, so that the entry under it in the history is that view. When it was,
 * the way back is the browser's own Back; when it was not — a link straight
 * to the sheet or to a solo — the view under it takes this entry's place
 * instead, and nothing is left behind it.
 */
interface Step {
  opened: boolean
}

/**
 * `push` is a step up the stack; `replace` is a change of view with no
 * step under it; `keep` is the same view with something else in it — a new
 * seed, a pin, the next piece — and leaves what the entry remembers alone.
 */
type Write = 'push' | 'replace' | 'keep'

function writeUrl(how: Write): void {
  const q = new URLSearchParams()
  q.set('seed', seed)
  if (solo) q.set('solo', solo)
  if (world) q.set('world', world)
  if (catalogOn) q.set('catalog', '1')
  const url = `?${q.toString()}`
  if (how === 'push') history.pushState({ opened: true } satisfies Step, '', url)
  else history.replaceState(how === 'keep' ? history.state : ({ opened: false } satisfies Step), '', url)
}

/* ------------------------------------------------------------------ stage */

interface View {
  setOverview?(on: boolean): void
  scroll?(): number
  savePng(filename: string, scale: number): void
  /** The show's and a solo's; the sheet of every piece has no one loop to save. */
  saveLoop?(filename: string, progress?: (done: number) => void): Promise<void>
  exportSize(scale: number): [number, number]
  destroy(): void
}

let overview = false
let view: View = mount()
writeUrl('keep')

/** The right thing on the canvas for the mode: the show, or the sheet of every piece. */
function mount(): View {
  if (catalogOn) {
    // The sheet opens where it was left, on the piece it was left for; the
    // piece is lit once, not again on every reroll.
    const focus = lastPick
    lastPick = null
    return createCatalog(stage, seed, { time: now }, (name, from) => pick(name, from), { scroll: sheetScroll, focus })
  }
  const s = createStage(stage, show, { time: now })
  // A solo has its own steady frame; the overview is the show's.
  s.setOverview(overview && !solo)
  return s
}

/** Rebuild everything from the seed and the mode, from `at` on the clock: the top, unless a view is being come back to. */
function rebuild(how: Write = 'keep', at = 0): void {
  show = new Show(seed, { solo, world })
  if (view.scroll) sheetScroll = view.scroll()
  view.destroy()
  view = mount()
  seek(at)
  writeUrl(how)
  sync()
}

function reroll(next = randomSeed()): void {
  seed = next
  rebuild()
}

/** Where the show was left, if this is still the show that was left. */
const resumeAt = (): number => (resume && resume.seed === seed && resume.world === world && !solo && !catalogOn ? resume.t : 0)

/** The piece being watched alone, as the sheet knows it. */
const soloEntry = (): Entry | null => (solo ? { name: solo, world: show.pinned?.name ?? '' } : null)

/** From the show up to the sheet of every piece: a step in the history, so back is the show, where it was. */
function openCatalog(): void {
  resume = { seed, world, t: now() }
  solo = null
  world = null
  catalogOn = true
  rebuild('push')
}

/** From the catalog into one piece's worlds, in the world it belongs to; a step in the history, so back is the sheet. */
function pick(name: string, from: string): void {
  solo = name
  world = from
  catalogOn = false
  rebuild('push')
}

/** From one piece alone to the one before or after it on the sheet, without going back to the sheet between. */
function step(dir: 1 | -1): void {
  if (viewName() !== 'solo') return
  const order = catalogOrder()
  const here = soloEntry()
  const i = order.findIndex((e) => e.name === here?.name && e.world === here?.world)
  const next = order[(Math.max(0, i) + dir + order.length) % order.length]
  solo = next.name
  world = next.world
  rebuild()
}

/** Stay in one world, or go round the loop again. */
function pinWorld(name: string | null): void {
  world = name
  rebuild()
}

/**
 * The way back: out of a solo to the catalog, out of the catalog to the
 * show. When this view was opened from the one under it, that is the
 * browser's Back, and `popstate` does the rest; when it was linked to
 * directly, the view under it takes its place.
 */
function back(): void {
  const from = viewName()
  if (from === 'show') return
  if ((history.state as Step | null)?.opened) {
    history.back()
    return
  }
  if (from === 'solo') {
    lastPick = soloEntry()
    solo = null
    world = null
    catalogOn = true
    rebuild('replace')
  } else {
    catalogOn = false
    world = resume?.seed === seed ? resume.world : null
    rebuild('replace', resumeAt())
  }
}

function setOverview(on: boolean): void {
  overview = on
  view.setOverview?.(on && !solo)
  sync()
}

const onPop = () => {
  // A tab change is the host's. This listener only walks the catalog stack, and only while this visit is up.
  if (!alive || modeFromPath(location.pathname) !== 'machine') return
  const from = viewName()
  const left = soloEntry()
  const current = seed
  readUrl()
  // Coming back down the stack keeps the seed in hand: a reroll up there
  // was a reroll of the whole thing, not of one view of it.
  if (VIEWS.indexOf(viewName()) < VIEWS.indexOf(from)) seed = current
  if (from === 'solo' && catalogOn) lastPick = left
  rebuild('keep', resumeAt())
}
window.addEventListener('popstate', onPop)

/* ------------------------------------------------------------------ the player */

const ui = createPlayer(shell, {
  key: 'space',
  clock: 'Position in this world',
  play: () => setPaused(!paused),
  seek(share) {
    const i = show.indexAt(now())
    setPaused(true)
    seek(show.begin(i) + share * show.universe(i).journey)
  },
})

// The title is the world the ball is in, and the list of the others: the loop, in its order, and beside it the builds.
// A world of the loop is skipped to at its next visit. A build is never on the loop's way, so it is stayed in; and a
// world picked while the show is staying in one is the one it stays in instead.
const builds = builtWorlds()
const worlds = createListbox({
  label: 'World',
  value: show.at(now()).universe.world.name,
  items: [
    ...WORLDS.map((w) => ({ value: w.name, label: w.label, note: w.note, group: builds.length ? 'The loop' : undefined })),
    // Two builds may be the same place; then each is told apart by its name.
    ...builds.map((w) => ({ value: w.name, label: builds.some((o) => o !== w && o.label === w.label) ? `${w.label} · ${w.name}` : w.label, note: w.note, group: 'Builds' })),
  ],
  onChange(name) {
    const w = WORLDS.find((o) => o.name === name)
    if (!w || WORLDS.some((o) => o === show.pinned)) return pinWorld(name)
    // Off a build and back on the loop, at the first visit to the world picked.
    if (show.pinned) pinWorld(null)
    seek(show.begin(show.nextVisit(show.indexAt(now()), w)))
  },
})
const piece = el('span')
ui.title.append(worlds.node, piece)

// Back is a player's back: to the top of this world first, and only from
// there to the world before it, so one press never loses the place.
const prevWorld = () => {
  const here = show.at(now())
  const i = here.universe.index
  seek(show.begin(here.local > 2 ? i : Math.max(0, i - 1)))
}
const nextWorldNow = () => seek(show.begin(show.indexAt(now()) + 1))
// A piece alone steps piece to piece where the show steps world to world.
const go = (dir: 1 | -1) => () => (viewName() === 'solo' ? step(dir) : dir < 0 ? prevWorld() : nextWorldNow())
const prevBtn = mark(ICON.previous, 'Back', go(-1))
const nextBtn = mark(ICON.next, 'Next', go(1))
ui.steps.append(prevBtn, nextBtn)

const restartBtn = mark(ICON.again, 'The show again, from the top', () => seek(0))
const lens = camera(
  [{ at: true, title: 'Zoom out to the whole world (O)' }, { at: false, title: 'Follow the ball (O)' }],
  setOverview,
)
// One button, one door: into the catalog from the show, and the way back from anywhere above it.
const toggleCatalog = () => (viewName() === 'show' ? openCatalog() : back())
const catalogBtn = mark(ICON.catalog, 'Every piece', toggleCatalog, 'C')
ui.left.append(restartBtn, lens.out, lens.in, catalogBtn)
ui.right.append(mark(ICON.reroll, 'A new seed, a new show', () => reroll(), 'R'))

const seedLine = seedRow(() => seed, reroll, 'Copy a link to this show')
const stay = toggle('Stay in this world', (on) => pinWorld(on ? show.at(now()).universe.world.name : null))
const stayRow = setting('Stay in this world', stay.node)
const speedChips = speeds(setSpeed)

// Saving: the frame, and the loop. The loop here is a world, from the cut that opens it to the cut that closes it.
const dims = el('span')
// The scale is one preference across the modes, kept where Explorations keeps it.
let exportScale = loadView().exportScale
const scaleChips = chips('Size', EXPORT_SCALES, (v) => `${v}×`, (v) => {
  exportScale = v
  saveView({ ...loadView(), exportScale })
  sync()
})
/** What a file is called: the view, the seed, and for the show the world it is a visit to. */
const exportName = (): string => {
  if (catalogOn) return `contraptions-catalog-${seed}`
  if (solo) return `contraptions-${solo}-${seed}`
  const u = show.at(now()).universe
  return `contraptions-machine-${seed}-${u.index}-${u.world.name}`
}
const saveBtn = act('Picture', 'This frame as a PNG', () => {
  view.savePng(exportName(), exportScale)
  said(saveBtn, 'Saved')
})
const canWebm = webmMime() !== null
/** How much of the loop has been recorded, 0 to 1, while it is. */
let recording: number | null = null
const saveLoopBtn = act('Loop', '', () => {
  const stage = view
  if (recording !== null || !stage.saveLoop) return
  void (async () => {
    // The clock is held for the encode and put back after it, so the show
    // picks up where it was and the readout does not run on under the recording.
    const wasPaused = paused
    const from = now()
    recording = 0
    setPaused(true)
    sync()
    try {
      await stage.saveLoop!(exportName(), (done) => {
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
      // Only if the stage recorded is still the stage: a reroll mid-way has its own clock.
      if (view === stage) {
        seek(from)
        setPaused(wasPaused)
      }
    }
  })()
})
ui.settings.append(
  seedLine.node,
  stayRow,
  setting('Speed', speedChips.node),
  setting('Size', scaleChips.node, dims),
  setting('Save', acts(saveBtn, saveLoopBtn)),
)

// The way back, on the stage itself, with the pieces either side of the one that is on it.
const wayBack = crumb(stage, back)
const besides = [
  mark(ICON.previous, 'The piece before', () => step(-1), '['),
  mark(ICON.next, 'The piece after', () => step(1), ']'),
]
wayBack.node.append(...besides)

/** What is on the stage, where it is not the show: a piece's name is the code's, so it is given its capital. */
const titled = (): string => (solo ? solo[0].toUpperCase() + solo.slice(1) : 'Catalog')

function sync(): void {
  seedLine.sync()
  ui.show(paused ? 'play' : 'pause', recording !== null)
  speedChips.set(speed)
  stay.set(!!world)
  const v = viewName()
  lens.set(overview)
  // The way back says where it goes, the same words in the player and on the stage.
  const under = v === 'solo' ? 'the catalog' : 'the machine'
  remark(catalogBtn, ICON.catalog, v === 'show' ? 'Every piece' : `Back to ${under}`, v === 'show' ? 'C' : 'esc')
  setOn(catalogBtn, v !== 'show')
  wayBack.say(v === 'show' ? null : v === 'solo' ? 'Catalog' : 'Machine')
  // The tab is named for what is on the stage: the views are steps in the
  // history, and a history of three entries all called the same thing is no
  // help in getting back.
  document.title = v === 'show' ? 'contraptions' : `${v === 'catalog' ? 'catalog' : solo} \u00b7 contraptions`
  // The loop, its jumps and the camera are the show's; a piece alone steps
  // through pieces instead; the sheet has no world to jump between or scrub.
  worlds.node.hidden = v !== 'show'
  piece.hidden = v === 'show'
  piece.textContent = titled()
  ui.steps.hidden = ui.scrub.parentElement!.hidden = saveLoopBtn.hidden = v === 'catalog'
  restartBtn.hidden = lens.out.hidden = lens.in.hidden = stayRow.hidden = v !== 'show'
  for (const b of besides) b.hidden = v !== 'solo'
  if (v === 'solo') {
    remark(prevBtn, ICON.previous, 'The piece before', '[')
    remark(nextBtn, ICON.next, 'The piece after', ']')
  } else {
    remark(prevBtn, ICON.previous, 'Back to the top of this world, then to the world before it', '\u21e7N')
    lastWorld = null
  }
  scaleChips.set(exportScale)
  saveBtn.disabled = recording !== null
  if (recording !== null) saveLoopBtn.textContent = `${Math.round(recording * 100)}%`
  else if (!saveLoopBtn.dataset.word) saveLoopBtn.textContent = 'Loop'
  saveLoopBtn.disabled = recording !== null || !canWebm
}

const pieces = catalogOrder().length
// What the player says changes a few times a second at most; writing it on
// every frame is wasted work, so skip until the text would change.
let lastSaid = ''
let lastWorld: object | null = null
let lastPaper = ''
let lastDims = ''
let raf = 0
function tick(): void {
  if (!alive) return
  const t = now()
  const here = show.at(t)
  const u = here.universe
  const title = viewName() === 'show' ? u.world.label : titled()
  const line = catalogOn ? `${pieces} pieces` : solo ? `${u.world.label} · ${u.theme.label}` : `${u.theme.label} · ${u.taste} · ${here.placed.piece.name}`
  if (title + line !== lastSaid) {
    lastSaid = title + line
    ui.say(title, line)
  }
  // Which world, and which comes next (or that the show is staying here).
  if (viewName() === 'show' && u !== lastWorld) {
    lastWorld = u
    worlds.set(u.world.name)
    remark(nextBtn, ICON.next, `Next: ${show.pinned ? `${u.world.label} again` : nextWorld(u.world).label}`, 'N')
  }
  if (!catalogOn) ui.at(here.local / u.journey, timeText(here.local, u.journey), timeText(u.journey, u.journey))
  // What Save would write: the picture's pixels, and the loop's length.
  const size = view.exportSize(exportScale).join(' × ')
  if (size + u.journey !== lastDims) {
    lastDims = size + u.journey
    dims.textContent = size
    saveLoopBtn.title = canWebm
      ? `WebM of this world, cut to cut: ${u.journey.toFixed(1)}s at the size it is on the screen`
      : 'WebM export needs a browser that can record the canvas.'
  }
  // The stage behind the canvas is this world's paper, so a resize never
  // flashes the page's ink behind the picture.
  if (u.theme.bg !== lastPaper) {
    lastPaper = u.theme.bg
    stage.style.setProperty('--paper', u.theme.bg)
  }
  raf = requestAnimationFrame(tick)
}
raf = requestAnimationFrame(tick)

/* ------------------------------------------------------------------ keys */

/** Keys that turn something on or off, which a held key must not keep doing (`onKey`). */
const HELD_ONCE = new Set([' ', 'o', 'c', 'p'])
const onKey = (e: KeyboardEvent) => {
  if (!alive) return
  // Never shadow browser chrome (cmd+S, ctrl+R, ...).
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const t = e.target
  // Typing in a field or nudging a slider owns the keyboard outright; a
  // focused button keeps only its activation keys, so the rest still work.
  if (t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return
  if (t instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return
  // A held toggle is one press: play, Overview, the catalog and the card do not strobe. Steps (R, N, the arrows) repeat.
  if (e.repeat && HELD_ONCE.has(e.key.toLowerCase())) {
    if (e.key === ' ') e.preventDefault()
    return
  }
  // N / n are deliberate opposites (previous / next world). Caps Lock must
  // not silence every other key.
  if (e.key === 'N') {
    if (!catalogOn) prevWorld()
    return
  }
  switch (e.key.toLowerCase()) {
    case ' ':
      e.preventDefault()
      setPaused(!paused)
      break
    case 'escape':
      back()
      break
    case 'r':
      reroll()
      break
    case 'n':
      if (!catalogOn) nextWorldNow()
      break
    case 'o':
      if (viewName() === 'show') setOverview(!overview)
      break
    case 'c':
      toggleCatalog()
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

sync()

// Dev handle for scripted capture.
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).rube = {
    seek,
    now,
    setPaused,
    reroll,
    pick,
    step,
    back,
    pinWorld,
    setCatalog: (on: boolean) => (on ? viewName() === 'show' && openCatalog() : viewName() === 'catalog' && back()),
    togglePanel: () => shell.toggle(),
    show: () => show,
    canvas: () => stage.querySelector('canvas') as HTMLCanvasElement,
    setOverview,
  }
}

  return () => {
    alive = false
    cancelAnimationFrame(raf)
    window.removeEventListener('popstate', onPop)
    window.removeEventListener('keydown', onKey)
    ui.destroy()
    view.destroy()
    if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).rube
  }
}

registerMode('machine', start)
