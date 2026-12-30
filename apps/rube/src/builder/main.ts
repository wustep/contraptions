import '../../../../src/analytics'
import '../../../../src/ui/styles.css'
import { downloadBlob } from '../../../../src/core/capture'
import { makeRng } from '../../../../src/core/rng'
import { randomSeed } from '../../../../src/core/seed'
import { createListbox } from '../../../../src/ui/listbox'
import { act, acts, chips, createPlayer, mark, said, setting } from '../../../../src/ui/player'
import { ICON, createShell, el, setOn } from '../../../../src/ui/shell'
import { createCatalog } from '../catalog'
import { createStage } from '../engine'
import { Show } from '../show'
import { worldByName } from '../worlds'
import { defaultWorldSpec, mendBuild, stockNames } from './compile'
import { folderBuilds, sampleBuilds } from './discover'
import { Stopped, gatewayModelIds, generatePiece, generateWorld, type Generator } from './generate'
import { PROVIDERS, PROVIDER_INFO, loadKey, loadSettings, modelsFor, providerLabel, resolveModel, saveKey, saveSettings, stillServed, type Keyed } from './providers'
import { deleteBuild, forgetUnreadable, install, installBuilds, installShipped, installedBuilds, saveBuild, storeKept, unreadable } from './registry'
import { ARCHETYPES, castFrom, scaffoldPiece, scaffoldWorld } from './scaffold'
import { BACKDROPS, BUILD_EXTENSION, BUILD_FORMAT, LIMITS, STOCK_WORLDS, emptyBuild, parseBuild, prettyJson, serializeBuild, slug, uniqueName, type Build, type PieceSpec, type WorldSpec } from './spec'

/**
 * The entry: the Builder. A prompt makes a piece — by a model when one is
 * chosen and its key is set, by the offline scaffolds when not — and the piece is on the stage at
 * once, alone between two portals exactly as the catalog shows a stock one,
 * because it *is* one by then: a `Piece` in a registered world. A second
 * prompt makes the place it plays in. Everything made is a build: kept in
 * this browser as it changes, exported as one JSON file, imported from one,
 * and played in Machine by pinning the show to it.
 *
 * The stage has three views of the build in hand: a piece alone, the sheet
 * of all its pieces, and its world as the show would run it. The player is
 * the workbench, and unlike the other modes this one opens with it out. The
 * prompt is always on it; under that is whatever the view is of, the piece
 * or the world, to be worked on. The build is the title. What is set once,
 * and what is done to a build as a whole, is behind the last button: who
 * writes it, its name, and its file.
 *
 * Every change to a build can be taken back (Undo, ⌘Z), a delete and a
 * rename included, and a model can be stopped while it writes.
 */

const stage = document.getElementById('stage')!
const panelFrame = document.getElementById('panel')!

installBuilds(folderBuilds(), sampleBuilds())

/* ------------------------------------------------------------------ state */

type ViewMode = 'piece' | 'sheet' | 'world'
const VIEW_MODES: ViewMode[] = ['piece', 'sheet', 'world']

const params = new URLSearchParams(location.search)
let seed = params.get('seed') || randomSeed()
let mode: ViewMode = VIEW_MODES.includes(params.get('view') as ViewMode) ? (params.get('view') as ViewMode) : 'piece'

/** The build on the bench: the one the link names, else the last one worked on here, else the sample, else a new one. */
function firstBuild(): Build {
  const all = installedBuilds()
  const named = all.find((i) => i.build.name === params.get('build'))
  const mine = [...all].reverse().find((i) => i.source === 'browser')
  return structuredClone((named ?? mine ?? all[0])?.build ?? emptyBuild('my-build'))
}

let build = firstBuild()
let selected: string | null = build.pieces.find((p) => p.name === params.get('piece'))?.name ?? build.pieces[0]?.name ?? null

/** How many times each prompt has been made, so making it again makes another. */
const variants = new Map<string, number>()
/** The next way to make this prompt: the first the first time, then each time another; never below `from`. */
function nextVariant(key: string, from = 0): number {
  const v = Math.max(variants.get(key) ?? from, from)
  variants.set(key, v + 1)
  return v
}

/** What a model is writing, while one is: the button that asked for it is its Stop button meanwhile. */
type Making = 'piece' | 'world' | 'again'
let making: Making | null = null
let stopper: AbortController | null = null

/* ------------------------------------------------------------------ clock */

let paused = false
let base = 0
let origin = performance.now()
const now = () => (paused ? base : base + (performance.now() - origin) / 1000)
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

/* ------------------------------------------------------------------ stage */

interface View {
  destroy(): void
}

let show: Show | null = null
let view: View | null = null
/** The part of the stage beside the player, for the sheet: the bench is too tall for one to be scrolled out from under it. */
const beside = el('div', { class: 'clear' })
beside.hidden = true
stage.append(beside)

/** What is actually on the stage: a piece alone needs a piece, and a sheet needs at least one. */
const shownMode = (): ViewMode => (build.pieces.length ? (mode === 'piece' && !selected ? 'world' : mode) : 'world')

function mount(): void {
  view?.destroy()
  show = null
  const world = worldByName(build.name)
  if (!world) {
    view = null
    return
  }
  const m = shownMode()
  beside.hidden = m !== 'sheet'
  if (m === 'sheet') {
    view = createCatalog(beside, seed, { time: now }, (name) => select(name, 'piece'), { worlds: [world], beside: true })
    // The sheet is on the paper of its first piece, and so is what is under the player.
    stage.style.setProperty('--paper', new Show(seed, { solo: build.pieces[0].name, world: build.name }).universe(0).theme.bg)
    return
  }
  show = new Show(seed, m === 'piece' ? { solo: selected, world: build.name } : { world: build.name })
  view = createStage(stage, show, { time: now })
}

function writeUrl(): void {
  const q = new URLSearchParams({ seed, build: build.name, view: mode })
  if (selected) q.set('piece', selected)
  history.replaceState(null, '', `?${q.toString()}`)
}

/** The build changed: keep it, put it in the show, and show it. The reasons, when it would not go in; nothing is touched then. */
function commit(): string[] {
  const { build: checked, errors } = parseBuild(build)
  const problems = checked ? saveBuild(checked) : errors
  if (problems.length) return problems
  if (selected && !build.pieces.some((p) => p.name === selected)) selected = build.pieces[0]?.name ?? null
  mount()
  seek(0)
  writeUrl()
  sync()
  return []
}

function select(name: string | null, to: ViewMode = mode): void {
  selected = name
  mode = to
  mount()
  seek(0)
  writeUrl()
  sync()
}

function setMode(next: ViewMode): void {
  mode = next
  mount()
  seek(0)
  writeUrl()
  sync()
}

function reroll(): void {
  seed = randomSeed()
  mount()
  seek(0)
  writeUrl()
  sync()
}

/** Put another build on the bench. */
function open(next: Build): void {
  build = structuredClone(next)
  selected = build.pieces[0]?.name ?? null
  if (!installedBuilds().some((i) => i.build.name === build.name)) install(build, 'browser')
  mount()
  seek(0)
  writeUrl()
  sync()
}

/** Every name a new piece may not take: the stock pieces', and the build's. */
const takenNames = (): Set<string> => new Set([...stockNames(), ...build.pieces.map((p) => p.name)])

/** What this browser keeps that this version cannot read: shown, offered back as files, and never saved over. */
const lost = unreadable()

/** Every build name in use here, the ones kept but unreadable included, so that nothing new is saved over one of them. */
const buildNames = (): string[] => [...installedBuilds().map((i) => i.build.name), ...lost.map((l) => l.name)]

/** A name no build here has yet, and no stock world. */
const freshBuildName = (stem: string): string => uniqueName(stem, new Set([...buildNames(), ...STOCK_WORLDS]))

const selectedSpec = (): PieceSpec | undefined => build.pieces.find((p) => p.name === selected)

/** The copy of a build that shipped with the site, as it is installed (the folder's over the samples'), or null. */
function shippedCopy(name: string): Build | null {
  for (const raw of [...folderBuilds(), ...sampleBuilds()]) {
    const found = parseBuild(raw).build
    if (found?.name === name) return mendBuild(found).build
  }
  return null
}

/* ------------------------------------------------------------------ undo */

interface Snapshot {
  build: Build
  selected: string | null
  mode: ViewMode
}

interface Step extends Snapshot {
  /** What undoing it takes back, in a few words: "remove gong". */
  label: string
  /** A build the change brought in under a name of its own (a rename, a new build, an import), taken out again by the undo. */
  drop?: string
}

const UNDO_LIMIT = 50
const undoSteps: Step[] = []
const snapshot = (): Snapshot => ({ build: structuredClone(build), selected, mode })

function remember(before: Snapshot, label: string, drop?: string): void {
  undoSteps.push({ ...before, label, drop })
  if (undoSteps.length > UNDO_LIMIT) undoSteps.shift()
  sync()
}

/**
 * Change the build on the bench with `edit`, keep it and show it, and
 * remember how it was so the change can be undone. What would not go in is
 * refused: the build is put back as it was, and the reasons come back.
 */
function change(label: string, edit: () => void): string[] {
  const before = snapshot()
  edit()
  const problems = commit()
  if (problems.length) {
    ;({ build, selected, mode } = before)
    sync()
    return problems
  }
  remember(before, label)
  return []
}

/** Take back the last change: the build as it was before it, on the bench again and kept again. */
function undo(): void {
  if (making) return
  const step = undoSteps.pop()
  if (!step) return
  build = structuredClone(step.build)
  selected = step.selected
  mode = step.mode
  // Kept again only if it differs from what is kept, and back to the shipped copy if it is that again:
  // undoing past a sample leaves the sample a sample, and no copy of it in this browser.
  const kept = installedBuilds().find((i) => i.build.name === build.name)
  const ship = shippedCopy(build.name)
  if (ship && serializeBuild(ship) === serializeBuild(build)) {
    if (kept?.source === 'browser') forget(build.name)
    mount()
    seek(0)
    writeUrl()
  } else if (kept && serializeBuild(kept.build) === serializeBuild(build)) {
    mount()
    seek(0)
    writeUrl()
  } else {
    const problems = commit()
    if (problems.length) {
      tell(`Could not undo ${step.label}: ${problems[0]}`, 'bad')
      return sync()
    }
  }
  if (step.drop && step.drop !== build.name) forget(step.drop)
  tell(`Undid ${step.label}.`)
  sync()
}

/* ------------------------------------------------------------------ the player */

const shell = createShell(panelFrame, 'builder')
const ui = createPlayer(shell, { key: 'space', play: () => setPaused(!paused), bench: true })

type Tone = 'plain' | 'bad'
const say = (node: HTMLElement, text: string, tone: Tone = 'plain') => {
  node.textContent = text
  node.dataset.tone = tone
}
/**
 * Where the outcome of an action is said: a make's under the prompt, and any other's in the player's own line. One at
 * a time: what an action says replaces what the last one said in the other, and under the prompt that is the
 * Generator's note again.
 */
const tell = (text: string, tone: Tone = 'plain') => {
  window.clearTimeout(telling)
  ui.tell(text, tone === 'bad')
  if (!text) return
  sayIdle()
  // What went well has been said once it has been read. What did not stays until the next thing is done.
  if (tone === 'plain') telling = window.setTimeout(() => ui.tell(''), Math.max(5000, text.length * 90))
}
let telling = 0
const sayMade = (text: string, tone: Tone = 'plain') => {
  say(promptStatus, text, tone)
  tell('')
}

/** A list of reasons, as the validator gives them. */
function problemsList(node: HTMLElement, problems: string[]): void {
  node.replaceChildren(...problems.slice(0, 8).map((p) => el('li', {}, [p])))
  node.hidden = !problems.length
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
/** What a piece takes up, and whether it throws the ball or paints it. */
const dimsOf = (p: PieceSpec) => [p.flight ? 'flight' : '', p.paint ? 'paints' : '', plural(p.cells.length, 'cell')].filter(Boolean).join(' · ')

/** Why a control that changes which build is on the bench is waiting. */
const WAIT = 'A model is still writing; wait for it, or press Stop.'

// Prompt — the one control the Builder leads with.
const promptInput = el('textarea', {
  rows: '3',
  spellcheck: 'false',
  maxlength: String(LIMITS.text),
  placeholder: 'a gong that rings when the ball brushes it',
  'aria-label': 'Describe a piece, or a place',
})
const makePieceBtn = act('Make piece', 'Make a piece from the prompt (⌘↵)', () => (making === 'piece' || making === 'again' ? stopper?.abort() : void makePiece()))
const makeWorldBtn = act('Make world', 'Make the place the pieces play in from the prompt: palettes, backdrop, rail and a borrowed cast (⇧⌘↵)', () => (making === 'world' ? stopper?.abort() : void makeWorld()))
const promptStatus = el('div', { class: 'status', role: 'status' })
// A few prompts to start from, while the prompt is empty: one for each of four of the mechanisms.
const examples = el('div', { class: 'chips', role: 'group', 'aria-label': 'Prompts to try' })
function dealExamples(): void {
  const picks = makeRng(`examples:${seed}`).shuffle([...ARCHETYPES]).slice(0, 4)
  examples.replaceChildren(
    ...picks.map((a) => {
      const b = el('button', { type: 'button', title: `Offline, this makes a piece that will ${a.label} the ball` }, [a.example])
      b.addEventListener('click', () => {
        promptInput.value = a.example
        promptInput.focus()
        sync()
      })
      return b
    }),
  )
}
promptInput.addEventListener('input', () => (examples.hidden = !!promptInput.value.trim()))
// The prompt's own button stops a Make again too: that one, and its Stop, may not be in view.
const promptSec = el('section', { class: 'prompt', 'aria-label': 'Prompt' }, [promptInput, examples, el('div', { class: 'make' }, [makePieceBtn, makeWorldBtn]), promptStatus])

// Who writes what is made: the scaffolds, Claude, or the AI Gateway (`providers.ts`).
let settings = loadSettings()
/** What the gateway says it serves today, once it has been asked. */
let gatewayLive: string[] | null = null
const offered = (name: Keyed) => (name === 'gateway' ? stillServed(modelsFor(name), gatewayLive) : modelsFor(name))
const chosenModel = (name: Keyed) => resolveModel(name, settings.models[name], offered(name))
/** The model to ask, if one is chosen and has its key. */
function generator(): Generator | null {
  const { provider } = settings
  if (provider === 'offline') return null
  const key = loadKey(provider)
  return key ? { provider, key, model: chosenModel(provider) } : null
}

const MECHANISMS = ARCHETYPES.map((a) => a.label).join(', ')
function idleStatus(): string {
  const { provider } = settings
  if (provider === 'offline') return 'Made offline, unless the settings name a model.'
  if (!loadKey(provider)) return `No ${providerLabel(provider)} key yet, so this is made offline. Paste one in the settings.`
  return `${chosenModel(provider)} writes it, or the offline scaffolds if it cannot.`
}
/** Say what the Generator is set to, unless a make is under way and its progress is what is said. */
const sayIdle = () => {
  if (!making) say(promptStatus, idleStatus())
}
/** Why a thing was scaffolded when a model was asked for, or nothing if none was. */
const noKeyNote = (): string => (settings.provider !== 'offline' && !loadKey(settings.provider) ? `no ${providerLabel(settings.provider)} key, so scaffolded offline` : 'scaffolded offline')

interface Made<T> {
  value: T
  note: string
  tone: Tone
  /** Whether a model wrote it, or the scaffolds. */
  byModel: boolean
}

/**
 * Run a make with its button as a Stop button until it is done. What it
 * made, or null when it was stopped or failed, having said so.
 */
async function run<T>(what: Making, work: (signal: AbortSignal) => Promise<T>): Promise<T | null> {
  if (making) return null
  const own = new AbortController()
  making = what
  stopper = own
  sync()
  try {
    return await work(own.signal)
  } catch (err) {
    if (err instanceof Stopped) sayMade('Stopped. Nothing was changed.')
    else sayMade(`That did not work: ${(err as Error).message}`, 'bad')
    return null
  } finally {
    making = null
    stopper = null
    sync()
  }
}

/** A piece for a prompt: by the model when one is chosen and has its key, else, or when the model could not, from the scaffolds. */
async function pieceFor(prompt: string, taken: ReadonlySet<string>, variant: number, signal: AbortSignal, instead?: string): Promise<Made<PieceSpec>> {
  const gen = generator()
  let failed = ''
  if (gen) {
    try {
      const value = await generatePiece(prompt, gen, taken, (text) => sayMade(text), signal, instead)
      return { value, note: `by ${gen.model}`, tone: 'plain', byModel: true }
    } catch (err) {
      // Whatever it failed with, a request that was stopped was stopped: nothing stands in for it.
      if (err instanceof Stopped || signal.aborted) throw new Stopped()
      failed = `${(err as Error).message} Scaffolded instead`
    }
  }
  return { value: scaffoldPiece(prompt, variant, taken), note: failed || noKeyNote(), tone: failed ? 'bad' : 'plain', byModel: false }
}

async function worldFor(prompt: string, variant: number, signal: AbortSignal): Promise<Made<WorldSpec>> {
  const gen = generator()
  let failed = ''
  if (gen) {
    try {
      return { value: await generateWorld(prompt, gen, (text) => sayMade(text), signal), note: `by ${gen.model}`, tone: 'plain', byModel: true }
    } catch (err) {
      if (err instanceof Stopped || signal.aborted) throw new Stopped()
      failed = `${(err as Error).message} Scaffolded instead`
    }
  }
  return { value: scaffoldWorld(prompt, variant), note: failed || noKeyNote(), tone: failed ? 'bad' : 'plain', byModel: false }
}

async function makePiece(): Promise<void> {
  if (making) return
  const prompt = promptInput.value.trim() || promptInput.placeholder
  if (build.pieces.length >= LIMITS.pieces) return sayMade(`A build holds ${LIMITS.pieces} pieces; remove one first.`, 'bad')
  const made = await run('piece', (signal) => pieceFor(prompt, takenNames(), nextVariant(prompt), signal))
  if (!made) return
  // The build may have changed while a model wrote it: the name is checked again as it goes in.
  const spec = { ...made.value, name: uniqueName(made.value.name, takenNames()) }
  // Edits typed into the pane and not applied are not thrown away by moving to the new piece.
  const stay = piecePane.edited() && !!selectedSpec()
  const problems = change(`make ${spec.name}`, () => {
    build.pieces.push(spec)
    if (stay) return
    selected = spec.name
    mode = 'piece'
  })
  if (problems.length) sayMade(`That piece would not go in: ${problems[0]}`, 'bad')
  else sayMade(`${spec.name}: ${made.note}.${stay ? ` It is in the list; ${selected} stays in hand, with your edits.` : ''}`, made.tone)
}

/** Everything about a piece but what it is called and what it says of itself: whether two makes came out the same. */
const bodyOf = (p: PieceSpec) => JSON.stringify([p.cells, p.exit, p.lane, p.shapes, p.paint ?? null, p.flight ?? false])

/** Make the piece in hand again from its prompt, another way, in its place. */
async function makeAgain(): Promise<void> {
  const spec = selectedSpec()
  if (!spec?.prompt || making) return
  const { name, prompt } = spec
  const others = () => {
    const taken = takenNames()
    taken.delete(name)
    return taken
  }
  const made = await run('again', async (signal) => {
    let next = await pieceFor(prompt, others(), nextVariant(prompt, 1), signal, spec.note)
    // Offline, a prompt that names the look leaves little to vary; a few more tries before saying so.
    for (let tries = 0; !next.byModel && bodyOf(next.value) === bodyOf(spec) && tries < 3; tries++) next = { ...next, value: scaffoldPiece(prompt, nextVariant(prompt, 1), others()) }
    return next
  })
  if (!made) return
  if (bodyOf(made.value) === bodyOf(spec)) {
    return say(
      promptStatus,
      made.byModel
        ? `${name} came back the same, ${made.note}. Try again, or say more in the prompt.`
        : `Offline, "${prompt}" always makes this ${name}. Say more in the prompt, or choose a model in the settings.`,
    )
  }
  const at = build.pieces.findIndex((p) => p.name === name)
  const next = { ...made.value, name: uniqueName(made.value.name, others()) }
  // Unapplied edits to another piece keep that piece in hand.
  const stay = piecePane.edited() && !!selectedSpec() && selected !== name
  const problems = change(`make ${name} again`, () => {
    if (at >= 0) build.pieces[at] = next
    else build.pieces.push(next)
    if (stay) return
    selected = next.name
    mode = 'piece'
  })
  if (problems.length) sayMade(`That piece would not go in: ${problems[0]}`, 'bad')
  else sayMade(`${next.name}: made again, ${made.note}.`, made.tone)
}

async function makeWorld(): Promise<void> {
  if (making) return
  const prompt = promptInput.value.trim()
  if (!prompt) return sayMade('Say what the place is: "a volcano island", "a midnight diner".', 'bad')
  const made = await run('world', (signal) => worldFor(prompt, nextVariant(`world:${prompt}`), signal))
  if (!made) return
  const world = made.value
  const problems = change(`make the world ${world.label ?? ''}`.trim(), () => {
    build.world = world
    mode = 'world'
  })
  if (problems.length) sayMade(`That world would not go in: ${problems[0]}`, 'bad')
  else sayMade(`${world.label ?? 'The world'}: ${made.note}.`, made.tone)
}

promptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault()
    void (e.shiftKey ? makeWorld() : makePiece())
  }
})

// Generator — who writes it. Each provider keeps its own key and its own choice of model.
const providers = chips('Who writes the piece', PROVIDERS, providerLabel, (name) => {
  settings = { ...settings, provider: name }
  saveSettings(settings)
  say(keyStatus, '')
  sayIdle()
  sync()
  refreshGateway()
})
PROVIDERS.forEach((name, i) => {
  providers.buttons[i].title = name === 'offline' ? 'The offline scaffolds: no key, no network' : `${PROVIDER_INFO[name].label}: your own key, sent only to ${PROVIDER_INFO[name].host}`
})
/** The gateway's own list, asked for once it is the provider: an id it has retired drops out of the picker. */
function refreshGateway(): void {
  if (settings.provider !== 'gateway' || gatewayLive) return
  void gatewayModelIds().then((ids) => {
    gatewayLive = ids
    sync()
  })
}
const models = createListbox({
  label: 'Model',
  value: '',
  items: [],
  onChange(id) {
    if (settings.provider === 'offline') return
    settings = { ...settings, models: { ...settings.models, [settings.provider]: id } }
    saveSettings(settings)
    sayIdle()
    sync()
  },
})
const keyInput = el('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'API key' })
const keyBtn = act('Save', 'Keep this key in this browser', () => {
  if (settings.provider === 'offline') return
  const key = keyInput.value.trim()
  saveKey(settings.provider, key)
  const warning = key ? keyWarning(settings.provider, key) : ''
  say(keyStatus, warning, 'bad')
  sayIdle()
  sync()
})
const forgetBtn = act('Forget', 'Take the key out of this browser', () => {
  if (settings.provider === 'offline') return
  saveKey(settings.provider, '')
  keyInput.value = ''
  say(keyStatus, '')
  sayIdle()
  sync()
})
const keyStatus = el('div', { class: 'status', role: 'status' })
/** A word on a key that looks like it belongs to the other provider. It is kept all the same: the provider has the last word. */
function keyWarning(provider: Keyed, key: string): string {
  const anthropic = key.startsWith('sk-ant-')
  if (provider === 'claude' && !anthropic) return 'That does not look like an Anthropic key (they start sk-ant-); saved anyway.'
  if (provider === 'gateway' && anthropic) return 'That looks like an Anthropic key; the AI Gateway takes a key of its own. Saved anyway.'
  return ''
}
keyInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') keyBtn.click()
})
const genNote = el('p', { class: 'status' })
const modelRow = setting('Model', models.node)
const keyRow = setting('Key', el('div', { class: 'acts' }, [keyInput, keyBtn, forgetBtn]))

// Build — which one is on the bench, what it is called, and what is in it.
const builds = createListbox({
  label: 'The build on the bench',
  value: build.name,
  items: [],
  onChange(name) {
    const next = installedBuilds().find((i) => i.build.name === name)
    if (next) open(next.build)
  },
})
ui.title.append(builds.node)
const newBtn = act('New', 'Start an empty build', () => {
  if (making) return tell(WAIT, 'bad')
  const before = snapshot()
  build = emptyBuild(freshBuildName('my-build'))
  selected = null
  commit()
  remember(before, 'new build', build.name)
  tell(`Started ${build.name}.`)
})
/** Take a build out of this browser. One that shipped with the site is still there under the browser's copy of it, and comes back. */
function forget(name: string): void {
  deleteBuild(name)
  const named = (files: unknown[]) => files.filter((raw) => (raw as { name?: unknown } | null)?.name === name)
  installShipped(named(sampleBuilds()), 'sample')
  installShipped(named(folderBuilds()), 'folder')
}
const deleteBtn = act('Delete', 'Remove this build from this browser (Undo brings it back)', () => {
  if (making) return tell(WAIT, 'bad')
  const before = snapshot()
  const name = build.name
  forget(name)
  const left = installedBuilds()
  const next = left.find((i) => i.build.name === name) ?? left[left.length - 1]
  if (next) open(next.build)
  else {
    build = emptyBuild('my-build')
    selected = null
    commit()
  }
  remember(before, `delete ${name}`)
  tell(`Deleted ${name}.${next?.build.name === name ? ' The copy that shipped with the site is back.' : ''} Undo brings it back.`)
})
const undoBtn = mark(ICON.undo, 'Undo', undo, '⌘Z')
const nameInput = el('input', { type: 'text', spellcheck: 'false', autocomplete: 'off', maxlength: String(LIMITS.name), 'aria-label': 'Build name' })
nameInput.addEventListener('change', () => {
  const next = slug(nameInput.value, 'my-build')
  if (next === build.name) return sync()
  if (making) {
    tell(WAIT, 'bad')
    return sync()
  }
  if (buildNames().includes(next) || (STOCK_WORLDS as readonly string[]).includes(next)) {
    tell(`"${next}" is taken.`, 'bad')
    return sync()
  }
  const before = snapshot()
  const old = build.name
  build.name = next
  const problems = commit()
  if (problems.length) {
    build = before.build
    tell(problems[0], 'bad')
    return sync()
  }
  forget(old)
  remember(before, `rename to ${next}`, next)
  tell('')
  sync()
})
// Builds kept here that this version cannot read: said once, with a way to have them back as files to mend by hand.
const lostNote = el('div', { class: 'status', 'data-tone': 'bad' })
const lostBtn = act('Download', 'Save each as it was kept, to fix and import', () => {
  // Each to a file of its own, even two of one name, or none.
  const files = new Set<string>()
  for (const l of lost) {
    const name = uniqueName(l.name, files)
    files.add(name)
    downloadBlob(new Blob([`${prettyJson(l.raw)}\n`], { type: 'application/json' }), `${name}${BUILD_EXTENSION}`)
  }
  lostForget.disabled = false
})
const lostForget = act('Forget', 'Take them out of this browser; download them first', () => {
  forgetUnreadable()
  lost.splice(0)
  lostRow.hidden = true
})
lostForget.disabled = true
const lostRow = el('div', {}, [lostNote, acts(lostBtn, lostForget)])
lostRow.hidden = !lost.length
if (lost.length) {
  lostNote.textContent = `${lost.length === 1 ? 'A build' : `${lost.length} builds`} kept here cannot be read by this version: ${lost.map((l) => `${l.name} (${l.errors[0]})`).join('; ')}. ${lost.length === 1 ? 'It is' : 'They are'} kept as ${lost.length === 1 ? 'it was' : 'they were'}.`
}
const pieceList = el('div', { class: 'pieces', role: 'listbox', 'aria-label': 'Pieces in this build' })

// Piece — the one in hand: what it is, and the whole of it as JSON.
const pieceNote = el('p')
const againBtn = act('Make again', '', () => (making === 'again' ? stopper?.abort() : void makeAgain()))
const removeBtn = act('Remove', 'Take this piece out of the build (Undo puts it back)', () => {
  const name = selected
  if (!name) return
  // A piece being made again is not taken away from under its make.
  if (making === 'again') return tell(WAIT, 'bad')
  change(`remove ${name}`, () => {
    build.pieces = build.pieces.filter((p) => p.name !== name)
    selected = build.pieces[0]?.name ?? null
  })
})
const copyPieceBtn = act('Copy', 'Copy this piece as JSON, to paste into another build', () => copy(copyPieceBtn, prettyJson(selectedSpec() ?? null)))
const copy = (b: HTMLButtonElement, text: string) => void navigator.clipboard.writeText(text).then(() => said(b, 'Copied'), () => said(b, 'Not copied'))

/**
 * A pane of JSON with Apply and Revert: what is typed is validated as a file
 * would be before it touches the build. What is typed stays until it is
 * applied or reverted, unless the thing it shows changes under it. It is
 * away until its button is pressed.
 */
function jsonPane(label: string, key: () => string, read: () => unknown, write: (value: unknown) => string[]): { opener: HTMLButtonElement; node: HTMLElement; refresh(): void; edited(): boolean } {
  const area = el('textarea', { class: 'json', rows: '12', spellcheck: 'false', 'aria-label': label })
  const problems = el('ul', { class: 'problems' })
  problems.hidden = true
  const apply = act('Apply', 'Check it and put it in the build', () => {
    let value: unknown
    try {
      value = JSON.parse(area.value)
    } catch (err) {
      return problemsList(problems, [`not JSON: ${(err as Error).message}`])
    }
    const found = write(value)
    problemsList(problems, found)
    if (!found.length) {
      edited = false
      refresh()
    }
  })
  const revert = act('Revert', 'Put back what is in the build', () => {
    edited = false
    refresh()
  })
  /** The text the pane last showed, of what, and whether it has been typed over since. */
  let shown = ''
  let shownKey = ''
  let edited = false
  const ready = () => (apply.disabled = revert.disabled = !edited)
  area.addEventListener('input', () => {
    edited = area.value !== shown
    ready()
  })
  const refresh = () => {
    const text = prettyJson(read())
    // What is typed stays while the pane still shows the same thing, as it was.
    if (edited && text === shown && key() === shownKey) return
    shownKey = key()
    shown = area.value = text
    edited = false
    problemsList(problems, [])
    ready()
  }
  const node = el('div', {}, [area, problems, acts(apply, revert)])
  node.hidden = true
  const opener = act('JSON', label, () => {
    node.hidden = !node.hidden
    setOn(opener, !node.hidden)
    opener.setAttribute('aria-expanded', String(!node.hidden))
    if (!node.hidden) node.scrollIntoView({ block: 'nearest' })
  })
  opener.setAttribute('aria-expanded', 'false')
  return { opener, node, refresh, edited: () => edited }
}

const piecePane = jsonPane(
  'The piece as JSON',
  () => `${build.name}/${selected}`,
  () => selectedSpec() ?? null,
  (value) => {
    const at = build.pieces.findIndex((p) => p.name === selected)
    if (at < 0) return ['no piece selected']
    if (making === 'again') return [WAIT]
    const name = build.pieces[at].name
    return change(`edit ${name}`, () => {
      build.pieces[at] = value as PieceSpec
      selected = (value as { name?: unknown } | null)?.name as string
    })
  },
)
const pieceSec = el('section', { 'aria-label': 'The piece in hand' }, [pieceNote, acts(againBtn, removeBtn, copyPieceBtn, piecePane.opener), piecePane.node])

// World — the place: its palettes, its paper, its rail and its cast.
const worldNote = el('p')
const swatches = el('div', { class: 'swatches' })
const rails = chips('Rail', STOCK_WORLDS, (name) => worldByName(name)?.label ?? name, (name) => {
  change(`the ${name} rail`, () => {
    build.world = { ...(build.world ?? defaultWorldSpec()), rail: name }
  })
})
rails.buttons.forEach((b) => (b.title = `Run the ${b.textContent} rail between the beats`))
// Any number of these, and one at the least.
const backdrops = chips('Backdrops', BACKDROPS, (name) => name, (name) => {
  const world = build.world ?? defaultWorldSpec()
  const has = world.backdrops.includes(name)
  const next = has ? world.backdrops.filter((x) => x !== name) : [...world.backdrops, name]
  if (!next.length) return
  change(`${has ? 'drop' : 'add'} the ${name} backdrop`, () => {
    build.world = { ...world, backdrops: next }
  })
})
backdrops.buttons.forEach((b, i) => (b.title = `A visit may be on ${BACKDROPS[i]} paper`))
const castNote = el('p')
let recasts = 0
const recastBtn = act('Recast', 'Borrow another six pieces from the stock world whose rail this is', () => {
  const world = build.world ?? defaultWorldSpec()
  change('recast', () => {
    build.world = { ...world, borrow: castFrom(world.rail, `${seed}:${++recasts}`) }
  })
})
const noCastBtn = act('No cast', 'Play the build’s own pieces alone', () => {
  change('no cast', () => {
    build.world = { ...(build.world ?? defaultWorldSpec()), borrow: [] }
  })
})
const plainBtn = act('Reset', 'Drop the world: the pieces play on Regular’s paper', () => {
  change('reset the world', () => {
    delete build.world
  })
})
const worldPane = jsonPane(
  'The world as JSON',
  () => build.name,
  () => build.world ?? defaultWorldSpec(),
  (value) =>
    change('edit the world', () => {
      build.world = value as WorldSpec
    }),
)
const machineLink = el('a', { class: 'act', href: '/machine/', title: 'Play this world in the loop, with the others' }, ['Play in Machine'])
// Machine knows the builds folder and this browser's builds. A sample not yet touched is in neither, so it is kept on the way out.
machineLink.addEventListener('click', () => void saveBuild(structuredClone(build)))
const worldSec = el('section', { 'aria-label': 'The world' }, [worldNote, setting('Palettes', swatches), setting('Rail', rails.node), setting('Backdrops', backdrops.node), setting('Cast', acts(recastBtn, noCastBtn)), castNote, acts(machineLink, plainBtn, worldPane.opener), worldPane.node])

// Preview — three views of the build, over what is on the bench for each; and the clock.
const views = chips('View', VIEW_MODES, (m) => m[0].toUpperCase() + m.slice(1), setMode)
views.buttons.forEach((b, i) => (b.title = ['The piece in hand, alone between two portals', 'Every piece in the build, as the catalog shows them', 'The build’s world as the show runs it'][i]))
ui.over.append(views.node)
const prevBtn = mark(ICON.previous, 'The piece before', () => stepPiece(-1), '[')
const nextBtn = mark(ICON.next, 'The piece after', () => stepPiece(1), ']')
ui.steps.append(prevBtn, nextBtn)
function stepPiece(dir: 1 | -1): void {
  if (!build.pieces.length) return
  const at = build.pieces.findIndex((p) => p.name === selected)
  select(build.pieces[(Math.max(0, at) + dir + build.pieces.length) % build.pieces.length].name, 'piece')
}

// File — out to one file, and back in from one.
const storeWarn = el('p', { class: 'bad', role: 'alert' }, [
  'This browser is not keeping builds: its storage is full or turned off. Export this one to keep it; Machine will not find it until it is kept.',
])
const exportBtn = act('Export', 'Save the build as one JSON file', () => {
  const name = `${build.name}${BUILD_EXTENSION}`
  downloadBlob(new Blob([serializeBuild(build)], { type: 'application/json' }), name)
  tell(`Saved ${name}: ${plural(build.pieces.length, 'piece')}${build.world ? ' and a world' : ''}.`)
})
const filePick = el('input', { type: 'file', accept: '.json,application/json', hidden: '' })
const importBtn = act('Import', `Open a ${BUILD_EXTENSION} file, drop one on the stage, or paste one (⌘V)`, () => filePick.click())
const copyBtn = act('Copy', 'Copy the build as JSON, to paste into another Builder', () => copy(copyBtn, serializeBuild(build)))

/**
 * A build brought in from outside: mended to fit today's stock pieces,
 * kept, and put on the bench. A build of the same name already kept here
 * is never replaced by a different one: the new one comes in under a name
 * of its own, and both are kept.
 */
function importBuild(read: Build, from: string): void {
  if (making) return tell(WAIT, 'bad')
  const { build: mended, notes } = mendBuild(read)
  const here = installedBuilds().find((i) => i.build.name === mended.name)
  const mine = here?.source === 'browser'
  if (mine && serializeBuild(here.build) === serializeBuild(mended)) {
    open(here.build)
    return tell(`${mended.name} is already here, as it is in ${from}.`)
  }
  // A different build of this name kept here, readable or not, is never saved over.
  const incoming = mine || lost.some((l) => l.name === mended.name) ? { ...mended, name: freshBuildName(mended.name) } : mended
  const before = snapshot()
  const problems = saveBuild(incoming)
  if (problems.length) return tell(`${from} would not go in: ${problems[0]}`, 'bad')
  open(incoming)
  remember(before, `import ${incoming.name}`, incoming.name)
  const what = `${plural(incoming.pieces.length, 'piece')}${incoming.world ? ' and a world' : ''}`
  const how = incoming.name === mended.name ? `Imported ${incoming.name}: ${what}.` : `Imported as ${incoming.name} (${what}): this browser already has a different ${mended.name}, and keeps it.`
  tell(notes.length ? `${how} Mended: ${notes.join('; ')}.` : how)
}

/** A build from a file's text: validated, then brought in. */
function importText(text: string, from: string): void {
  const { build: read, errors } = parseBuild(text)
  if (!read) return tell(`${from} is not a build: ${errors[0]}${errors.length > 1 ? ` (and ${errors.length - 1} more)` : ''}`, 'bad')
  importBuild(read, from)
}
async function importFile(file: File): Promise<void> {
  if (file.size > LIMITS.bytes) return tell(`${file.name} is larger than ${LIMITS.bytes / 1024} KB.`, 'bad')
  importText(await file.text(), file.name)
}
filePick.addEventListener('change', () => {
  const file = filePick.files?.[0]
  if (file) void importFile(file)
  filePick.value = ''
})
window.addEventListener('dragover', (e) => e.preventDefault())
window.addEventListener('drop', (e) => {
  e.preventDefault()
  const file = e.dataTransfer?.files[0]
  if (file) void importFile(file)
})

/**
 * What was pasted on the page, outside a text field: a whole build comes in
 * as an import; a piece joins the build on the bench; a world becomes its
 * world. The same JSON the Copy buttons put on the clipboard.
 */
function pasteText(text: string): void {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return tell('What was pasted is not JSON.', 'bad')
  }
  const obj = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  if (obj.format === BUILD_FORMAT) return importText(text, 'What was pasted')
  if (Array.isArray(obj.lane) && Array.isArray(obj.shapes)) {
    if (build.pieces.length >= LIMITS.pieces) return tell(`A build holds ${LIMITS.pieces} pieces; remove one first.`, 'bad')
    const spec = { weight: 1, ...obj } as PieceSpec
    spec.name = uniqueName(slug(typeof obj.name === 'string' ? obj.name : '', 'piece'), takenNames())
    const problems = change(`paste ${spec.name}`, () => {
      build.pieces.push(spec)
      selected = spec.name
      mode = 'piece'
    })
    return tell(problems.length ? `That piece would not go in: ${problems[0]}` : `Pasted ${spec.name} into ${build.name}.`, problems.length ? 'bad' : 'plain')
  }
  if (Array.isArray(obj.themes) && Array.isArray(obj.backdrops)) {
    const problems = change('paste a world', () => {
      build.world = obj as unknown as WorldSpec
      mode = 'world'
    })
    return tell(problems.length ? `That world would not go in: ${problems[0]}` : `Pasted a world into ${build.name}.`, problems.length ? 'bad' : 'plain')
  }
  tell('What was pasted is not a build, a piece or a world.', 'bad')
}
window.addEventListener('paste', (e) => {
  const t = e.target
  if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) return
  const text = e.clipboardData?.getData('text') ?? ''
  if (!text.trim().startsWith('{')) return
  e.preventDefault()
  if (making) return tell(WAIT, 'bad')
  pasteText(text)
})

const seedNote = el('span', { class: 'value' })
ui.about.append(storeWarn, lostRow, promptSec, pieceList, pieceSec, worldSec)
ui.left.append(undoBtn)
ui.right.append(mark(ICON.reroll, 'Another seed: another palette, another map', () => {
  reroll()
  dealExamples()
}, 'R'))
ui.settings.append(
  setting('Written by', providers.node),
  modelRow,
  keyRow,
  keyStatus,
  genNote,
  setting('Name', nameInput),
  setting('Build', acts(newBtn, deleteBtn)),
  setting('File', acts(exportBtn, importBtn, copyBtn)),
  filePick,
  setting('Seed', seedNote),
)

/* ------------------------------------------------------------------ sync */

/** A make button: its label, or Stop while it is one making. */
function labelButton(b: HTMLButtonElement, what: Making | Making[], label: string): void {
  const stopping = !!making && ([] as Making[]).concat(what).includes(making)
  b.textContent = stopping ? 'Stop' : label
  b.disabled = !!making && !stopping
}

function sync(): void {
  const all = installedBuilds()
  // By name, which is what the Name field edits and what no two builds share.
  builds.setItems(all.map((i) => ({ value: i.build.name, label: i.build.name, note: [i.build.world?.label ?? i.build.label, i.source === 'browser' ? '' : i.source].filter(Boolean).join(' · ') || undefined })), build.name)
  const here = all.find((i) => i.build.name === build.name)
  deleteBtn.disabled = here?.source !== 'browser'
  // What would put another build on the bench waits for a model that is writing into this one.
  newBtn.disabled = nameInput.disabled = importBtn.disabled = builds.node.inert = !!making
  builds.node.classList.toggle('disabled', !!making)
  if (making) deleteBtn.disabled = true
  const last = undoSteps[undoSteps.length - 1]
  undoBtn.disabled = !last || !!making
  undoBtn.title = last ? `Undo ${last.label} (⌘Z)` : 'Nothing to undo'
  if (document.activeElement !== nameInput) nameInput.value = build.name

  const shown = shownMode()
  views.set(shown)
  views.buttons.forEach((b, i) => (b.disabled = VIEW_MODES[i] !== 'world' && !build.pieces.length))
  prevBtn.disabled = nextBtn.disabled = build.pieces.length < 2
  // A row reached by the keyboard is still where the keyboard is once the rows are drawn again.
  const steering = !!pieceList.querySelector(':focus-visible')
  pieceList.replaceChildren(
    ...build.pieces.map((p) => {
      const row = el('button', { type: 'button', class: `piece${p.name === selected ? ' on' : ''}`, role: 'option', 'aria-selected': String(p.name === selected) }, [
        el('b', {}, [p.name]),
        el('span', {}, [dimsOf(p)]),
      ])
      row.addEventListener('click', () => select(p.name, 'piece'))
      return row
    }),
  )
  if (steering) pieceList.querySelector<HTMLElement>('.on')?.focus()
  if (!build.pieces.length) pieceList.replaceChildren(el('p', {}, ['Nothing here yet. Describe a piece and press Make piece, or paste one.']))
  // The world's bench is the world's: its pieces are the other two views'.
  pieceList.hidden = shown === 'world' && !!build.pieces.length

  const spec = selectedSpec()
  pieceSec.hidden = shown !== 'piece'
  if (spec) {
    pieceNote.textContent = spec.note ?? ''
    labelButton(againBtn, 'again', 'Make again')
    if (!making) againBtn.disabled = !spec.prompt
    removeBtn.disabled = making === 'again'
    againBtn.title = spec.prompt ? `Make this piece again from its prompt, another way: "${spec.prompt}"` : 'This piece has no prompt to make it from'
    piecePane.refresh()
  }

  const world = build.world ?? defaultWorldSpec()
  worldSec.hidden = shown !== 'world'
  worldNote.textContent = build.world ? (world.note ?? '') : 'No world of its own yet: it plays on Regular’s paper and rail.'
  swatches.replaceChildren(
    ...world.themes.map((t) => {
      const chip = el('span', { class: 'lb-swatch', title: `${t.label}${t.note ? `: ${t.note}` : ''}` }, t.colors.map((c) => el('i', { style: `background:${c}` })))
      chip.style.background = t.bg
      return chip
    }),
  )
  rails.set(world.rail)
  BACKDROPS.forEach((name, i) => setOn(backdrops.buttons[i], world.backdrops.includes(name)))
  castNote.textContent = world.borrow.length ? world.borrow.join(' · ') : 'None: the build’s own pieces alone.'
  plainBtn.disabled = !build.world
  worldPane.refresh()

  const { provider } = settings
  providers.set(provider)
  modelRow.hidden = keyRow.hidden = provider === 'offline'
  if (provider === 'offline') say(genNote, `No key, no network. The prompt picks one of ${ARCHETYPES.length} mechanisms (${MECHANISMS}) and names the piece for its noun.`)
  else {
    const info = PROVIDER_INFO[provider]
    // The list is the provider's own, and the choice is the one last made for it, or its default.
    models.setItems(offered(provider).map((m) => ({ value: m.id, label: m.label, note: `${m.id}: ${m.note}` })), chosenModel(provider))
    const saved = loadKey(provider)
    keyInput.placeholder = info.keyHint
    if (document.activeElement !== keyInput) keyInput.value = saved
    forgetBtn.disabled = !saved
    say(genNote, `${saved ? 'The key is' : `Paste a key from ${info.keysAt}. It is`} kept in this browser and sent only to ${info.host}.`)
  }

  labelButton(makePieceBtn, ['piece', 'again'], 'Make piece')
  labelButton(makeWorldBtn, 'world', 'Make world')
  examples.hidden = !!promptInput.value.trim()

  ui.show(paused ? 'play' : 'pause')
  ui.say(build.name, shown === 'piece' && spec ? `${spec.name} · ${dimsOf(spec)}` : shown === 'sheet' ? plural(build.pieces.length, 'piece') : !build.pieces.length ? 'Nothing in it yet' : `${plural(build.pieces.length, 'piece')}, ${world.borrow.length || 'none'} borrowed`)
  seedNote.textContent = seed
  storeWarn.hidden = storeKept()
  machineLink.href = `/machine/?seed=${encodeURIComponent(seed)}&world=${encodeURIComponent(build.name)}`
  document.title = `${build.name} · builder · contraptions`
}

// The stage behind the canvas is the paper of the world on it.
let lastPaper = ''
function tick(): void {
  if (show) {
    const bg = show.at(now()).universe.theme.bg
    if (bg !== lastPaper) {
      lastPaper = bg
      stage.style.setProperty('--paper', bg)
    }
  } else lastPaper = ''
  requestAnimationFrame(tick)
}

/* ------------------------------------------------------------------ keys */

const typing = (t: EventTarget | null) => t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement

window.addEventListener('keydown', (e) => {
  // ⌘Z takes back the last change to the build; in a text field it is the field's own.
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') {
    if (typing(e.target)) return
    e.preventDefault()
    undo()
    return
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const t = e.target
  if (typing(t)) return
  if (t instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return
  switch (e.key) {
    case ' ':
      e.preventDefault()
      setPaused(!paused)
      break
    case 'r':
      reroll()
      dealExamples()
      break
    case 'p':
      shell.toggle()
      break
    case '[':
    case ']':
      stepPiece(e.key === ']' ? 1 : -1)
      break
  }
})

// The bench starts with its build in the show: the sample is already there, a new one is not.
if (!installedBuilds().some((i) => i.build.name === build.name)) commit()
else {
  mount()
  writeUrl()
}
dealExamples()
sayIdle()
sync()
refreshGateway()
requestAnimationFrame(tick)

// Dev handle for scripted capture.
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).builder = {
    seek,
    now,
    setPaused,
    select,
    setMode,
    importText,
    pasteText,
    undo,
    build: () => build,
    exportText: () => serializeBuild(build),
    togglePanel: () => shell.toggle(),
    canvas: () => stage.querySelector('canvas') as HTMLCanvasElement,
  }
}
