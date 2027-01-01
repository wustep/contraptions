import { downloadBlob, webmMime } from '../../../../src/core/capture'
import { randomSeed } from '../../../../src/core/seed'
import { createListbox } from '../../../../src/ui/listbox'
import { act, acts, camera, chips, createPlayer, crumb, mark, remark, said, seedRow, setting, speeds } from '../../../../src/ui/player'
import { ICON, el } from '../../../../src/ui/shell'
import { EXPORT_SCALES, loadView, saveView, timeText } from '../../../../src/ui/view'
import { EVERY, H, W, type RealmId } from '../multiverse/atlas'
import { CALLED, REALMS } from '../multiverse/realms'
import { EACH, coloursOf, slugOf, solo, type Solo, type Which } from '../multiverse/solo'
import { density } from '../multiverse/still'
import { createAlone } from './alone'
import type { Ground } from './main'
import { createPainters } from './painters'
import { createSheet, type Sheet } from './sheet'
import { Tile, inTurn } from './tile'
import { createWorld } from './world'

/**
 * The Playground's other side: the contraptions of Blue Ball Multiverse, to be looked at as the machines are on this
 * one. It has the same three views and the same ways between them.
 *
 *   ?view=multiverse                                    the **sheet** of them all, a band a world (`sheet.ts`)
 *   ?view=multiverse&world=<world>&solo=<contraption>   **one** by itself, with the ball going through it (`alone.ts`)
 *   ?view=multiverse&world=<world>                      a whole **world** run, the camera on a ball (`world.ts`)
 *
 * The contraptions, the worlds and the stage are the Multiverse's (`../multiverse`), which knows nothing of this. The seed
 * is what it is there: it says which of its palettes a world is in, and which way and how each contraption is made.
 */

type ViewName = 'sheet' | 'piece' | 'world'
/** What a history entry remembers: whether it was opened from the sheet, so that Back is the way back. */
interface Step {
  opened: boolean
}
type Write = 'push' | 'replace' | 'keep'

/** What the list to pick from calls the sheet, which is not a world. */
const SHEET = 'sheet'
const isRealm = (id: string | null): id is RealmId => EVERY.some((e) => e === id)
const capital = (name: string): string => name[0].toUpperCase() + name.slice(1)

export function multiverse({ shell, stage: root, swap, mine, kept }: Ground): () => void {
  let alive = true
  let seed = ''
  /** The world in hand, if there is one; and the contraption of it that is alone. */
  let world: RealmId | null = null
  let piece: Which | null = null

  function readUrl(): void {
    const params = new URLSearchParams(location.search)
    seed = params.get('seed') || randomSeed()
    const pin = params.get('world')
    world = isRealm(pin) ? pin : null
    // One named without its world, or in the wrong one, is looked for in them all.
    const name = params.get('solo')
    const known = name ? EACH.filter((e) => slugOf(e.name) === slugOf(name)) : []
    piece = known.find((e) => e.realm === world) ?? known[0] ?? null
    if (piece) world = piece.realm
  }
  readUrl()
  const viewName = (): ViewName => (piece ? 'piece' : world ? 'world' : 'sheet')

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
    seek(now())
    paused = next
    sync()
  }
  const setSpeed = (next: number) => {
    seek(now())
    speed = next
    sync()
  }

  /* ------------------------------------------------------------------ the views */

  const painters = createPainters()
  const alone = createAlone(root, shell.root, painters)
  const plane = createWorld(root)
  /** It is made the first time it is wanted: a link to one contraption does without. */
  let sheet: Sheet | null = null
  /** The contraption alone, made. */
  let made: Solo | null = null
  /** What is come back from, to the sheet. */
  let left: Which | RealmId | null = null
  /** How many views there have been, so that what is begun in one is not ended in another. */
  let views = 0

  function mount(): void {
    const v = viewName()
    views++
    made = piece && solo(piece, seed)
    alone.open(made, seed)
    plane.open(v === 'world' ? world : null, seed)
    if (v === 'sheet') {
      sheet ??= createSheet({ host: root, painters, seed, scroll: kept.scroll, pick, run })
      sheet.plant(seed)
      sheet.show(true, left)
      left = null
    } else {
      sheet?.show(false)
      root.style.setProperty('--paper', coloursOf(world!, seed).ground)
    }
    sync()
  }

  function writeUrl(how: Write): void {
    const q = new URLSearchParams({ view: 'multiverse', seed })
    if (world) q.set('world', world)
    if (piece) q.set('solo', slugOf(piece.name))
    const url = `?${q}`
    if (how === 'push') history.pushState({ opened: true } satisfies Step, '', url)
    else history.replaceState(how === 'keep' ? history.state : ({ opened: false } satisfies Step), '', url)
  }

  function rebuild(how: Write = 'keep'): void {
    // The sheet is as it was left, and so is the time on it: nothing on it jumps.
    if (viewName() !== 'sheet') seek(0)
    writeUrl(how)
    mount()
  }
  function reroll(next = randomSeed()): void {
    seed = next
    rebuild()
  }
  /** From the sheet to one of its contraptions, or to a whole world; or from any view to another. */
  function pick(which: Which): void {
    const up = viewName() === 'sheet'
    piece = which
    world = which.realm
    rebuild(up ? 'push' : 'keep')
  }
  function run(realm: RealmId): void {
    const up = viewName() === 'sheet'
    piece = null
    world = realm
    rebuild(up ? 'push' : 'keep')
  }
  /** From one alone to the one before or after it on the sheet; and on the sheet, from world to world. */
  function step(dir: 1 | -1): void {
    if (viewName() === 'sheet') return sheet!.step(dir)
    if (!piece) return
    piece = EACH[(EACH.indexOf(piece) + dir + EACH.length) % EACH.length]
    world = piece.realm
    rebuild()
  }
  /** The way back, to the sheet: the browser's Back when this view was opened from it, its place taken when not. */
  function back(): void {
    if (viewName() === 'sheet') return
    if ((history.state as Step | null)?.opened) return history.back()
    left = piece ?? world
    piece = world = null
    rebuild('replace')
  }
  const onPop = () => {
    if (!alive || !mine()) return
    const from = piece ?? world
    const current = seed
    readUrl()
    // Coming back down to the sheet keeps the seed in hand, as on the other side.
    if (from && viewName() === 'sheet') {
      seed = current
      left = from
    }
    rebuild()
  }
  window.addEventListener('popstate', onPop)

  let overview = false
  function setOverview(on: boolean): void {
    overview = on
    plane.setOverview(on)
    sync()
  }

  /* ------------------------------------------------------------------ the player */

  /** Where the clock is: once round a contraption, or from one end of a map to the other. */
  function lap(t = now()): { from: number; whole: number } | null {
    if (made) return { from: Math.floor(t / made.loop) * made.loop, whole: made.loop }
    if (viewName() !== 'world') return null
    const i = plane.indexAt(t)
    return { from: plane.begin(i), whole: plane.journey(i) }
  }
  const ui = createPlayer(shell, {
    key: 'space',
    clock: 'Position in this loop',
    play: () => setPaused(!paused),
    seek(share) {
      const round = lap()
      if (!round) return
      setPaused(true)
      // The end of it is the end of it, and not the beginning of the next.
      seek(round.from + Math.min(share * round.whole, round.whole - 1e-3))
    },
  })
  ui.over.append(swap)

  // The title is what is on the stage, and the list of what else could be: the sheet, and every world, by a picture of
  // the first of its great works.
  const faces = EVERY.map((realm) => {
    const canvas = el('canvas')
    const { name } = REALMS[realm].kit.find((c) => c.big) ?? REALMS[realm].kit[0]
    return { realm, canvas, tile: new Tile({ realm, name }, canvas, painters) }
  })
  const places = createListbox({
    label: 'On the stage',
    value: world ?? SHEET,
    cols: 6,
    items: [
      { value: SHEET, label: 'Every contraption' },
      ...faces.map(({ realm, canvas }) => ({ value: realm, label: CALLED[realm], note: REALMS[realm].school, picture: canvas, group: 'Run a world' })),
    ],
    onChange: (id) => (isRealm(id) ? run(id) : back()),
  })
  const name = el('span')
  ui.title.append(places.node, name)
  /** Those of its pictures that are in sight, which is none of them while it is shut. */
  let hung: typeof faces = []
  const seen = new Set<Element>()
  const eye = new IntersectionObserver((news) => {
    for (const { target, isIntersecting } of news) seen[isIntersecting ? 'add' : 'delete'](target)
    hung = faces.filter(({ canvas }) => seen.has(canvas))
  })
  for (const { canvas } of faces) eye.observe(canvas)
  const turns = inTurn()
  function hang(t: number): void {
    if (!hung.length) return
    const w = Math.round(hung[0].canvas.clientWidth * density())
    turns.make(hung, (f) => f.tile.ready(seed, w, Math.round((w * H) / W), () => (seen.has(f.canvas) ? faces.indexOf(f) : null)))
    const tiles = hung.map(({ tile }) => tile)
    turns.paint(tiles, t, tiles.filter((tile) => tile.bare && tile.paint(t)).length)
  }

  const map = (dir: 1 | -1) => {
    const t = now()
    const i = plane.indexAt(t)
    seek(plane.begin(dir > 0 ? i + 1 : t - plane.begin(i) > 2 ? i : Math.max(0, i - 1)))
  }
  // One alone steps to the next, a world map to map, and the sheet world to world.
  const go = (dir: 1 | -1) => () => (viewName() === 'world' ? map(dir) : step(dir))
  const prevBtn = mark(ICON.previous, 'Back', go(-1))
  const nextBtn = mark(ICON.next, 'Next', go(1))
  ui.steps.append(prevBtn, nextBtn)

  const lens = camera(
    [{ at: true, title: 'Zoom out to the whole map (O)' }, { at: false, title: 'Follow the ball (O)' }],
    setOverview,
  )
  /** The world in hand run: that of the contraption alone, or on the sheet the band under the pointer, or the one in view. */
  const runHere = () => run(world ?? sheet!.world())
  const sheetBtn = mark(ICON.catalog, 'Back to every contraption', back, 'esc')
  sheetBtn.classList.add('on')
  const runBtn = mark(ICON.machine, 'Run this world', runHere, 'W')
  ui.left.append(lens.out, lens.in, sheetBtn, runBtn)
  ui.right.append(mark(ICON.reroll, 'A new seed: new colours, new variants, new maps', () => reroll(), 'R'))

  const seedLine = seedRow(() => seed, reroll, 'Copy a link to this view')
  const speedChips = speeds(setSpeed)
  const dims = el('span')
  let exportScale = loadView().exportScale
  const scaleChips = chips('Size', EXPORT_SCALES, (v) => `${v}×`, (v) => {
    exportScale = v
    saveView({ ...loadView(), exportScale })
    sync()
  })
  const exportName = (): string => ['contraptions-multiverse', world, piece && slugOf(piece.name), seed].filter(Boolean).join('-')
  /** What a picture is taken of. */
  const inView = () => (viewName() === 'sheet' ? sheet! : viewName() === 'piece' ? alone : plane)

  let filing = false
  const saveBtn = act('Picture', 'This view as a PNG', () => {
    const [file, t] = [exportName(), now()]
    filing = true
    sync()
    void (async () => {
      const canvas = await inView().still(exportScale, t)
      const blob = canvas && await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
      if (blob) downloadBlob(blob, `${file}.png`)
      return !!blob
    })().catch((err) => {
      console.error(err)
      return false
    }).then((done) => {
      filing = false
      if (!alive) return
      sync()
      said(saveBtn, done ? 'Saved' : 'Not saved')
    })
  })
  const canWebm = webmMime() !== null
  /** How much of the loop has been recorded, 0 to 1, while it is. */
  let recording: number | null = null
  const saveLoopBtn = act('Loop', '', () => {
    const round = lap()
    if (recording !== null || !round) return
    const [wasPaused, t, view] = [paused, now(), views]
    const progress = (done: number) => {
      // To go on to something else is to have done with it.
      if (view !== views) throw new Error('left')
      recording = done
      sync()
    }
    setPaused(true)
    progress(0)
    void (made ? alone.record(exportName(), round.from, progress) : plane.record(exportName(), plane.indexAt(t), progress))
      .then(() => 'Saved', (err) => {
        if (view === views) console.error(err)
        return 'Failed'
      })
      .then((word) => {
        recording = null
        if (!alive) return
        if (view === views) seek(t)
        setPaused(wasPaused)
        sync()
        if (view === views) said(saveLoopBtn, word)
      })
  })
  ui.settings.append(
    seedLine.node,
    setting('Speed', speedChips.node),
    setting('Size', scaleChips.node, dims),
    setting('Save', acts(saveBtn, saveLoopBtn)),
  )

  const wayBack = crumb(root, back)
  const besides = [mark(ICON.previous, 'The contraption before', () => step(-1), '['), mark(ICON.next, 'The contraption after', () => step(1), ']')]
  wayBack.node.append(...besides)

  function sync(): void {
    const v = viewName()
    seedLine.sync()
    ui.show(paused ? 'play' : 'pause', recording !== null)
    speedChips.set(speed)
    lens.set(overview)
    document.title = `${piece?.name ?? (world ? CALLED[world].toLowerCase() : 'multiverse')} · playground`
    wayBack.say(v === 'sheet' ? null : 'Playground')
    for (const b of besides) b.hidden = v !== 'piece'
    places.node.hidden = v === 'piece'
    name.hidden = v !== 'piece'
    if (piece) name.textContent = capital(piece.name)
    places.set(world ?? SHEET)
    ui.scrub.parentElement!.hidden = sheetBtn.hidden = saveLoopBtn.hidden = v === 'sheet'
    lens.out.hidden = lens.in.hidden = v !== 'world'
    runBtn.hidden = v === 'world'
    const [before, after, keys] = {
      sheet: ['The world before', 'The world after', ['[', ']']],
      piece: ['The contraption before', 'The contraption after', ['[', ']']],
      world: ['Back to the top of this map, then to the one before it', 'Another map of the same world', ['\u21e7N', 'N']],
    }[v] as [string, string, [string, string]]
    remark(prevBtn, ICON.previous, before, keys[0])
    remark(nextBtn, ICON.next, after, keys[1])
    scaleChips.set(exportScale)
    const busy = filing || recording !== null
    saveBtn.disabled = busy
    if (recording !== null) saveLoopBtn.textContent = `${Math.round(recording * 100)}%`
    else if (!saveLoopBtn.dataset.word) saveLoopBtn.textContent = 'Loop'
    saveLoopBtn.disabled = busy || !canWebm
  }

  /* ------------------------------------------------------------------ keys */

  /** Keys that turn something on or off, or go somewhere, which a held key must not keep doing. */
  const HELD_ONCE = new Set([' ', 'o', 'c', 'p', 'w'])
  const nudge = (by: number) => {
    setPaused(true)
    seek(now() + by)
  }
  const onKey = (e: KeyboardEvent) => {
    if (!alive || e.metaKey || e.ctrlKey || e.altKey) return
    const t = e.target
    if (t instanceof HTMLInputElement || (t instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter'))) return
    const key = e.key.toLowerCase()
    if (key === ' ') e.preventDefault()
    // While a loop is being recorded the clock is the recorder's.
    if ((e.repeat && HELD_ONCE.has(key)) || (recording !== null && key !== 'p')) return
    const mapped = viewName() === 'world'
    switch (key) {
      case ' ': return setPaused(!paused)
      case 'escape':
      case 'c': return back()
      case 'r': return reroll()
      case 'w': return mapped ? undefined : runHere()
      // N and ⇧N are the next map and the one before.
      case 'n': return mapped ? map(e.shiftKey ? -1 : 1) : undefined
      case 'o': return mapped ? setOverview(!overview) : undefined
      case '[': return step(-1)
      case ']': return step(1)
      case 'p': return shell.toggle()
      case 'arrowright': return nudge(e.shiftKey ? 1 : 1 / 60)
      case 'arrowleft': return nudge(e.shiftKey ? -1 : -1 / 60)
    }
  }
  window.addEventListener('keydown', onKey)

  /* ------------------------------------------------------------------ go */

  let told = ''
  let raf = 0
  function frame(): void {
    const t = now()
    const v = viewName()
    if (recording === null) {
      if (v === 'sheet') sheet!.frame(t)
      else if (v === 'piece') alone.frame(t)
      else plane.frame(t)
    }
    hang(t)
    const round = lap(t)
    if (round) ui.at((t - round.from) / round.whole, timeText(t - round.from, round.whole), timeText(round.whole, round.whole))
    const [title, line] = v === 'sheet'
      ? ['Every contraption', `${EACH.length} in ${EVERY.length} worlds`]
      : piece ? [capital(piece.name), `${CALLED[piece.realm]} · ${REALMS[piece.realm].school}`]
      : [CALLED[world!], `Map ${plane.indexAt(t) + 1} · ${plane.called(t)}`]
    const size = inView().size(exportScale).join(' × ')
    if (told === (told = [title, line, size, round?.whole].join('|'))) return
    ui.say(title, line)
    dims.textContent = size
    saveLoopBtn.title = !canWebm
      ? 'WebM export needs a browser that can record the canvas.'
      : round ? `WebM of ${v === 'piece' ? 'it once round' : 'this map from end to end'}: ${round.whole.toFixed(1)}s at the size it is on the screen` : ''
  }
  writeUrl('keep')
  mount()
  frame()
  raf = requestAnimationFrame(function tick() {
    if (!alive) return
    frame()
    raf = requestAnimationFrame(tick)
  })

  // Dev handle for scripted capture, as the other side's.
  if (import.meta.env.DEV) {
    ;(window as unknown as Record<string, unknown>).rube = {
      seek, now, setPaused, reroll, pick, run, step, back, setOverview, lap,
      togglePanel: () => shell.toggle(),
      sheet: () => sheet,
      solo: () => made,
      each: EACH,
    }
  }

  return () => {
    alive = false
    views++
    cancelAnimationFrame(raf)
    if (sheet) kept.scroll = sheet.scroll()
    window.removeEventListener('popstate', onPop)
    window.removeEventListener('keydown', onKey)
    ui.destroy()
    wayBack.node.remove()
    eye.disconnect()
    for (const { tile } of faces) tile.rest(true)
    sheet?.destroy()
    alone.destroy()
    plane.destroy()
    painters.close()
    if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).rube
  }
}
