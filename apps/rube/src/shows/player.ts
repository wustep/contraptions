import '../../../../src/ui/styles.css'
import { Autoplay, asMusic, onReturn, type Answer, type How } from '../../../../src/ui/autoplay'
import { ICON, SMALL, el, icon, setOn, type Shell } from '../../../../src/ui/shell'
import { createListbox } from '../../../../src/ui/listbox'
import { createPlayOver } from '../../../../src/ui/play-over'
import { act, acts, camera, chips, createPlayer, mark, remark, said, setting, speeds, toggle as onOff, type Player } from '../../../../src/ui/player'
import { Transport, clockText } from './clock'
import { discoverShows } from './discover'
import { recordingFormat } from './record'
import { musicOnYouTube, performanceProblems, pickVersion, placeCard, shelves, type Performance, type TitleCard, type Version } from './registry'
import { showCard as shareCard, showFromPath, showPath } from './share'
import { createSoundtrack, prefetchSoundtrack } from './soundtrack'
import './youtube.css'
import { FRAME_SIZES, createShowStage, type FrameSize } from './stage'

/**
 * The entry: Shows. Machine set to music — a machine choreographed to a
 * piece of music, the soundtrack locked to it — in the same player as the
 * other modes (`src/ui/player.ts`). Which show and which version of it,
 * since the same music may have several takes side by side (`registry.ts`);
 * a clock over the whole show, from ¼× to 4×, with the music on unless it
 * is turned off; and Save, which saves the frame or the whole show as
 * **picture and music only**. Nothing is ever written on a show's canvas
 * (`stage.ts`), so what is in the player — the title, the credit, the
 * clock — is in the player and nowhere else.
 *
 * A show has its own address, `/shows/<work>/` or `/shows/<work>/<take>/`,
 * a page of its own with its own share card (`share.ts`), and the address
 * bar keeps to it as the show changes, so a link is a take.
 * `?show=<work>&take=<take>` still names one. `/shows/` with no work opens
 * Clair de Lune, Take B.
 *
 * The stage is the play button: a click or a tap anywhere on it plays or
 * pauses. On a phone the card would take half the show, so it goes away
 * while a show plays and comes back when it is paused. The bar goes too,
 * left alone over a show that is playing, and stays over one that is not.
 *
 * What a viewer reaches for mid-show is in the player's row: the top of the
 * show, the sound, the camera, Theater. The speed, a show's dialogue and
 * captions, and Save are its settings.
 *
 * A show opens playing, music and all, where the browser lets it. Where it
 * wants a press first, the show waits at the top under one large play
 * button, and starts with its music on that press. Where the music is
 * stopped later, by a call or for a tab that was left, it waits there in
 * the same way. However it was come to, by a link, the picker or Theater,
 * it does not run on silently (`src/ui/autoplay.ts`). Only where the music
 * is not to be had, tried by hand as well, does it go on without, and says so.
 *
 * Theater (`theater.ts`) runs this same player with a host: the host picks
 * each show, keeps its own address, adds what is its own to the player, and
 * is told when a show has played through so it can put on the next. Its
 * door is on this player (T): Theater is a way of watching Shows, not a tab.
 */

/** What runs the player when the visitor is not the one choosing the show. */
export interface ShowsHost {
  /** The address the player keeps to, in place of the show's own. */
  path: string
  /** The take to open with, handed the one the address named, if it named one. */
  first(named: Version | null): Version | null
  /**
   * The take after this one: a show has played through, or is being skipped. Null leaves the stage as it is. It is none
   * of `past`, while there is any other.
   */
  next(past?: ReadonlySet<Version>): Version | null
  /** What the host adds to the player. `skip` puts the next take on now; `play` puts this one on. */
  player(ui: Player, skip: () => void, play: (version: Version) => void): void
  /** A take is going on the stage. */
  opened?(version: Version): void
  /** The take `next()` would give, without moving on: loaded, and its music fetched, while this one plays. */
  upNext?(): Version | null
}

/** How long a show has played before the next one is fetched: the one on the stage has the line to itself first. */
const WARM_NEXT = 15000

/** Where the camera stands, widest first: the whole world, the ball followed, or close on it. */
type Camera = 'overview' | 'follow' | 'zoom'
const CAMERAS: readonly { at: Camera; title: string }[] = [
  { at: 'overview', title: 'Zoom out to the whole world (O)' },
  { at: 'follow', title: 'Follow the ball, as the show was framed' },
  { at: 'zoom', title: 'Zoom in on the action (Z)' },
]

/** Every take the page found, once: Shows and Theater hold the same versions, so a load is shared between them. */
export const { works, problems } = discoverShows()
for (const problem of problems) console.warn(`shows: ${problem}`)

/** One visit. The chrome is already up; this fills the stage and the player, and the return stops the music. */
export function start(shell: Shell, host?: ShowsHost): () => void {
  const stageRoot = document.getElementById('stage')!
  let alive = true

  const params = new URLSearchParams(location.search)
/** The address named a show on arrival. A tab into Shows does not: the show is chosen here. */
const pathShow = showFromPath(location.pathname)

/* ------------------------------------------------------------------ state */

let current: Version | null = host
  ? host.first(params.get('show') ? pickVersion(works, params.get('show'), params.get('take')) : null)
  : pathShow
    ? pickVersion(works, pathShow.work, pathShow.take)
    : pickVersion(works, params.get('show'), params.get('take'))
let perf: Performance | null = null
let transport: Transport | null = null
/** Counts every version opened, so a load that comes back late knows it has been overtaken. */
let generation = 0
let loading = false
let failed = ''
let speed = 1
let muted = false
let overview = false
let zoom = false
let size: FrameSize = FRAME_SIZES.find((s) => s.label === '1080p') ?? FRAME_SIZES[FRAME_SIZES.length - 1]
let recording: AbortController | null = null

// YouTube's player for the music, where a version names its upload. Shown, in the card: its terms want it seen.
const playerHost = el('div', { class: 'yt-host' })
playerHost.hidden = true
/** `?music=file` plays the site's own file even where YouTube could, to hear the two side by side. */
const musicPrefer = params.get('music') === 'file' ? 'file' : 'youtube'
const music = createSoundtrack(playerHost, musicPrefer)
const ask = (how: How): Promise<Answer> => music.play(transport?.now() ?? 0, how)
/** How the music starts, and whether the show is to wait for it. */
const auto = new Autoplay({
  ask,
  pulse: () => music.pulse(),
  changed: () => heed(),
})
asMusic()
const stage = createShowStage(stageRoot, { time: () => transport?.now() ?? 0 })
/** A version is loaded once: its machine and its music are the same every time it is come back to. */
const loads = new Map<Version, Promise<Performance>>()

function loadOf(version: Version): Promise<Performance> {
  let load = loads.get(version)
  if (!load) {
    load = version.load()
    loads.set(version, load)
  }
  return load
}

/** Under a host, a take that would not load, or whose music would not, is passed over after this long: long enough to read why. */
const SKIP_AFTER = 4000
/** But where this many have not loaded, or all there are have failed, only after this long: the line is gone, and may be back by then. */
const SKIP_FAILED = 4
const SKIP_SLOWLY = 60000
/** And where the music of one that was going stops coming, this long: with the line back it goes on by itself, and with a player that is stuck it does not. */
const SKIP_MIDWAY = 600000
/** What has failed since a show was last heard. */
const failures = new Set<Version>()
/** The one on the stage has failed, and the next goes on in a moment. */
let passing = false
let skipTimer = 0
/**
 * Under a host nobody is choosing: the stage says what would not load, then the next one goes on, as it would have at
 * the end, and not one that has just failed while there is any other. Not round and round a pool where nothing loads
 * (offline): after a few it takes its time. But it does not stop there for good, since nobody need be looking.
 */
function passOver(midway = false): void {
  if (!host || !current) return
  const mine = generation
  // `failed` is the take itself. Music may be wanting in one (YouTube's, where that is blocked), and not in the next.
  passing = !midway && !failures.has(current) && (!failed || failures.size + 1 < SKIP_FAILED)
  failures.add(current)
  window.clearTimeout(skipTimer)
  skipTimer = window.setTimeout(() => {
    if (alive && mine === generation) advance(failures)
  }, passing ? SKIP_AFTER : midway ? SKIP_MIDWAY : SKIP_SLOWLY)
}

/** The host's next take, readied in the background so the handover to it is not cold. */
let warmTimer = 0
function warmNext(): void {
  window.clearTimeout(warmTimer)
  const mine = generation
  warmTimer = window.setTimeout(() => {
    const up = host?.upNext?.()
    if (!alive || mine !== generation || !up || up === current) return
    loadOf(up).then(
      (p) => prefetchSoundtrack(p.soundtrack, musicPrefer),
      // Tried again, for real, when it comes up.
      () => loads.delete(up),
    )
  }, WARM_NEXT)
}

/** The show's own address (`share.ts`), keeping only the dev's `?music=`. */
function writeUrl(): void {
  const q = new URLSearchParams()
  const musicParam = params.get('music')
  if (musicParam) q.set('music', musicParam)
  const query = q.toString()
  const path = host ? host.path : current ? showPath(works, current.work, current.take) : '/shows/'
  history.replaceState(history.state, '', `${path}${query ? `?${query}` : ''}`)
}

/* ------------------------------------------------------------------ transport */

/** A phone, either way up: the card takes its room from the show. */
const phone = window.matchMedia(SMALL)

/** Music a recording can take: a file the site serves, or music made in the page, which renders one for it. */
const hasFile = (p: Performance | null): boolean => !!(p?.soundtrack?.src || p?.soundtrack?.live)
/** Whether there is music to play here: not YouTube's alone, where the address asks for files. */
const hasMusic = (): boolean => !!perf?.soundtrack && (musicPrefer === 'youtube' || hasFile(perf))
/** And whether it is on: not turned off, nor gone on without. */
const musicOn = (): boolean => hasMusic() && !muted && !auto.lost

/** The show goes, and its music is asked for: inside the press, where there is one behind it. `theirs` was on the music's own player, or a headset. */
function play(press = false, theirs = false): void {
  if (!transport || recording) return
  if (transport.ended) {
    seek(0)
    // Music that was given up is tried again with a new start.
    auto.lost = false
  }
  transport.play()
  start(press, theirs)
  sync()
}

/** It was pressed for while YouTube's players were still to come, and that may not count with them. */
let early = false
/** Refused even to a press, as far as YouTube can tell: the browser may want that inside YouTube's own player, as iOS can. */
const ownPress = (): boolean => auto.why === 'refused' && auto.pressed && !early && music.source() === 'youtube'

/** The music is the clock, so the show waits for it. With none to hear there is nothing to wait for, and it runs on the wall. */
function start(press: boolean, theirs = false): void {
  early = press && music.state() === 'loading'
  // Somebody is here, or nothing is wanting.
  if (press || !musicOn()) failures.clear()
  if (musicOn()) {
    auto.want(press)
    return
  }
  auto.rest()
  // Turned off, it is not needed. But one that was started on its own player goes on there, unheard, and keeps the time.
  if (theirs) void ask({ press })
  else music.pause()
}

function pause(): void {
  if (!transport) return
  transport.pause()
  music.pause()
  auto.rest()
  sync()
}

/** The card was brought out for a press on YouTube's own player. */
let broughtOut = false
/** This show's music has been heard. */
let begun = false
/** The music has come, or stopped, or is not to be had. */
function heed(): void {
  if (!alive) return
  window.clearTimeout(skipTimer)
  passing = false
  if (auto.phase === 'playing') {
    begun = true
    failures.clear()
    if (broughtOut && phone.matches) shell.setPanel(false)
    broughtOut = false
  } else if (auto.lost) music.pause()
  // Where no more of it comes midway, the line is gone, for the next show as well, and this one goes on when it is back.
  else if (auto.why === 'failed' || auto.why === 'dry') passOver(auto.why === 'dry' && begun)
  // To be pressed there (`onPlayer`).
  else if (ownPress()) {
    broughtOut = true
    shell.setPanel(true)
  }
  sync()
}

// A pause by hand, so the press that picks the show back up is known from its first start. On a phone that press puts
// the card away at once, before the picture has moved a frame; the pause that brought the card out stays as it was.
let pausedByHand = false
function toggle(): void {
  // A show held for a press stands still, whatever it was told: this is the press.
  if (transport?.playing && auto.phase !== 'held') {
    pausedByHand = true
    pause()
    return
  }
  if (pausedByHand && phone.matches) shell.setPanel(false)
  pausedByHand = false
  play(true)
}

function seek(t: number): void {
  if (!transport) return
  lastT = transport.seek(t)
  music.seek(lastT)
  // Back from past the end of its music, which has stopped there by itself: it is asked for again.
  if (transport.playing && auto.phase === 'playing' && music.pulse().state === 'stopped') start(true)
}

function setSpeed(next: number): void {
  speed = next
  transport?.setSpeed(next)
  music.setSpeed(next)
  sync()
}

function setMuted(next: boolean): void {
  muted = next
  music.setMuted(next)
  // Turned on, it is tried again even where the show had gone on without it.
  if (!next) auto.lost = false
  if (transport?.playing) {
    // Turned on, it is asked for where the show is; turned off while the show waits for it, the show goes on without.
    // What is playing when it is turned off goes on unheard, and keeps the time.
    if (!next || auto.waits) start(true)
    else auto.rest()
  }
  sync()
}

function setOverview(on: boolean): void {
  overview = on
  if (on) zoom = false
  stage.setOverview(on)
  stage.setZoom(zoom)
  sync()
}

function setZoom(on: boolean): void {
  zoom = on
  if (on) overview = false
  stage.setZoom(on)
  stage.setOverview(overview)
  sync()
}

function setCamera(next: Camera): void {
  overview = next === 'overview'
  zoom = next === 'zoom'
  stage.setOverview(overview)
  stage.setZoom(zoom)
  sync()
}

/** Put a version on the stage from the top, and start it if asked. */
async function open(version: Version, thenPlay: boolean): Promise<void> {
  if (!alive) return
  const mine = ++generation
  pausedByHand = passing = begun = false
  auto.anew()
  music.load(null)
  stage.set(null)
  // Hold YouTube's box open, at its final size and shimmering, while the show loads, so the card does not jump
  // when the music turns out to be YouTube's (`youtube.css`).
  const tube = musicPrefer === 'youtube' && musicOnYouTube(version.work)
  playerHost.hidden = !tube
  playerHost.classList.toggle('yt-loading', tube)
  perf = null
  transport = null
  current = version
  host?.opened?.(version)
  loading = true
  failed = ''
  saving = { text: '' }
  writeUrl()
  sync()
  try {
    const loaded = await loadOf(version)
    if (!alive || mine !== generation) return
    const wrong = performanceProblems(loaded)
    if (wrong.length) throw new Error(wrong.join(', '))
    perf = loaded
    loaded.dialogue?.(dialogue)
    transport = new Transport({ duration: loaded.duration, heard: () => music.position(), waits: () => auto.waits, loop: !!loaded.loop })
    transport.setSpeed(speed)
    lastT = 0
    music.load(loaded.soundtrack ?? null)
    stage.set(loaded)
    if (host?.upNext) warmNext()
  } catch (err) {
    if (!alive || mine !== generation) return
    // A version that would not load may load next time; one that loaded wrong will not.
    loads.delete(version)
    // No show, no music: the box held open for it closes.
    playerHost.hidden = true
    playerHost.classList.remove('yt-loading')
    console.error(err)
    failed = err instanceof Error ? err.message : String(err)
    passOver()
  }
  loading = false
  sync()
  if (thenPlay) play()
}

/** The take before or after this one, round the takes of this work. */
function step(dir: 1 | -1): void {
  if (host) return
  const work = works.find((w) => w.work === current?.work)
  if (!work || work.versions.length < 2 || recording) return
  const i = work.versions.indexOf(current!)
  void open(work.versions[(i + dir + work.versions.length) % work.versions.length], true)
}

/** A take the visitor picked out of the host's list, on now: the way the host's own next goes on. */
function playNow(version: Version): void {
  if (recording) return
  void open(version, true)
}

/** The host's next take, on now. A pool of one plays it again. */
function advance(past?: ReadonlySet<Version>): void {
  if (!host || recording) return
  const next = host.next(past)
  if (next) void open(next, true)
}

/* ------------------------------------------------------------------ the player */

const ui = createPlayer(shell, {
  key: 'space',
  clock: 'Position in the show',
  // A recording under way: the button is the way to stop it.
  play: () => (recording ? recording.abort() : toggle()),
  seek(share) {
    if (!transport) return
    pause()
    seek(share * transport.duration)
  },
})

// Which music, and which take of it. The title is the picker, so the name is said once; a take row stands under it
// only where there are takes to choose between.
const workList = createListbox({
  label: 'Show',
  value: current?.work ?? '',
  // On their shelves (`registry.ts`): Machine, Movies, Ambient, each with its favourites starred and first, and a
  // film's work with the film it is after.
  items: shelves(works).flatMap((s) => s.works.map((w) => ({ value: w.work, label: w.title, aside: w.film, group: s.section, mark: w.favorite === undefined ? undefined : icon(ICON.star) }))),
  onChange: (work) => {
    const next = pickVersion(works, work, null)
    // Under a host a pick goes on as its next one would, and the running order carries on after it.
    if (next && !recording) void open(next, true)
    // A pick refused while a recording runs: the list goes back to what is on the stage.
    else sync()
  },
})
const takeRow = el('div', { class: 'chips takes', role: 'group', 'aria-label': 'Take' })
let takeChips: { version: Version; b: HTMLButtonElement }[] = []
const note = el('p')
if (works.length) ui.title.append(workList.node)
else ui.title.append('No shows yet')
ui.about.append(takeRow, note, playerHost)

// The one thing to do on a stage that is standing still: at either end of a show, and where its music wants a press.
const over = createPlayOver(() => play(true))
stageRoot.append(over.node)

// While a show loads, or when it would not, the stage says so: the player says it too, but the card starts away,
// and a blank stage reads as broken. A failed load is tried again by a reload: the browser keeps a module that would
// not fetch as failed for the life of the page, so asking again here gets the same answer. The address is the show.
const stageNoteText = el('span')
const retryBtn = el('button', { type: 'button' }, ['Reload'])
retryBtn.addEventListener('click', () => location.reload())
const stageNote = el('div', { class: 'stage-note', role: 'status' }, [stageNoteText, retryBtn])
stageNote.hidden = true
stageRoot.append(stageNote)

// The stage is the play button. Not a press on something standing on it.
// The stage outlives this visit, so the listener is taken off it on the way out.
const onStageClick = (e: MouseEvent) => {
  if (!alive || !transport || recording || e.button !== 0) return
  if (e.target instanceof Element && e.target.closest('button, a, iframe, input')) return
  // On a picture that stands still while its music is on the way, it is a press for that to come, not for it to stop.
  if (auto.phase === 'asking') play(true)
  else toggle()
}
stageRoot.addEventListener('click', onStageClick)

// On a phone the card takes its room from the show: away while it plays, back when it is paused. Only on a change, so the
// card can still be opened or closed by hand in between. And the bar stays on the stage while a show stands still.
let wasPlaying: boolean | null = null
function followPanel(playing: boolean): void {
  shell.hold(!playing || auto.waits)
  if (playing === wasPlaying) return
  wasPlaying = playing
  if (phone.matches) shell.setPanel(!playing)
}

// The row, with the key of each in its title. On the left what runs the show: the top of it, its sound, and the camera.
const restartBtn = mark(ICON.previous, 'Back to the top of the show', () => seek(0), 'Home')
const musicBtn = mark(ICON.sound, 'Music', () => setMuted(musicOn()))
const lens = camera(CAMERAS, setCamera)
ui.left.append(restartBtn, musicBtn, lens.out, lens.in)
const speedChips = speeds(setSpeed)
// Sound captions, for a show that has them (`Performance.captions`): off unless the viewer turns them on, and
// remembered in this browser.
const CAPTIONS_KEY = 'shows-captions'
let captions = (() => {
  try {
    return localStorage.getItem(CAPTIONS_KEY) === '1'
  } catch {
    return false
  }
})()
const ccChips = onOff('Sound captions', (on) => on !== captions && toggleCaptions())
const ccRow = setting('Captions', ccChips.node)
function toggleCaptions(): void {
  captions = !captions
  try {
    localStorage.setItem(CAPTIONS_KEY, captions ? '1' : '0')
  } catch {}
  sync()
  if (transport) renderWords(transport.now())
}
// Dialogue, for a show that has it (`Performance.dialogue`): off unless the viewer turns it on, and remembered in this
// browser. The show plays straight through without it.
const DIALOGUE_KEY = 'shows-dialogue'
let dialogue = (() => {
  try {
    return localStorage.getItem(DIALOGUE_KEY) === '1'
  } catch {
    return false
  }
})()
const dlChips = onOff('Dialogue', (on) => on !== dialogue && toggleDialogue())
const dlRow = setting('Dialogue', dlChips.node)
function toggleDialogue(): void {
  dialogue = !dialogue
  try {
    localStorage.setItem(DIALOGUE_KEY, dialogue ? '1' : '0')
  } catch {}
  perf?.dialogue?.(dialogue)
  stage.repaint()
  sync()
  if (transport) renderWords(transport.now())
}
// Theater is a way of watching Shows, not a mode beside it, so its door is on the player: in, with the show that is
// on going first and the rest shuffled after it; out, to the page of whichever show is on by then.
const doorBtn = mark(ICON.theater, host ? 'Leave theater' : 'Theater: one show after another, shuffled, starting with this one', () => goThrough(), 'T')
if (host) setOn(doorBtn, true)
ui.right.append(doorBtn)
function goThrough(): void {
  if (!alive || recording) return
  if (host) shell.go('shows', current ? showPath(works, current.work, current.take) : '/shows/')
  else shell.go('theater', current ? `/theater/?show=${current.work}&take=${current.take}` : '/theater/')
}

// Saving — the frame, and the show. Picture and music; nothing written on either. While a recording runs, the button
// that started it stops it, and so does the player's own.
const sizeChips = chips('Size', FRAME_SIZES, (s) => s.label, (s) => {
  size = s
  sync()
})
sizeChips.buttons.forEach((b, i) => (b.title = `${FRAME_SIZES[i].w} × ${FRAME_SIZES[i].h}`))
const exportName = (): string => `contraptions-show-${current?.work}-${current?.take}`
/** What came of a save, until the next one or another show. */
let saving: { text: string; bad?: boolean } = { text: '' }
const saves = (text: string, bad = false): void => {
  saving = { text, bad }
  sync()
}
const errText = (err: unknown): string => (err instanceof Error ? err.message : String(err))
const pngBtn = act('Picture', 'This frame as a PNG: the picture alone, nothing written on it', () => {
  if (!perf || !transport || recording) return
  const at = transport.now()
  void stage.savePng(`${exportName()}-${at.toFixed(2)}s`, size, at).then(() => said(pngBtn, 'Saved'), (err) => saves(errText(err), true))
})
const recordBtn = act('Video', '', () => {
  if (recording) {
    recording.abort()
    return
  }
  if (!perf) return
  pause()
  const mine = (recording = new AbortController())
  recorded = 0
  const name = `${exportName()}${speed === 1 ? '' : `-${speed}x`}`
  const words = credited() ? ', and the credits' : ', nothing written on it'
  ui.open(false)
  saves('Playing the show through once to record it. Keep this tab in front.')
  void stage
    .saveVideo(name, size, speed, !muted, mine.signal, (done) => {
      if (Math.round(done * 100) === Math.round(recorded * 100)) return
      recorded = done
      sync()
    })
    .then(
      (saved) => saves(saved ? `Saved: ${hasFile(perf) ? 'picture and music' : perf?.soundtrack ? 'the picture, silent (the music is YouTube’s)' : 'the picture'}${words}.` : 'Stopped. No file was kept.'),
      (err) => {
        console.error(err)
        saves(errText(err), true)
      },
    )
    .finally(() => {
      recording = null
      sync()
    })
})
/** How much of the show the recording has, 0 to 1. */
let recorded = 0

ui.settings.append(setting('Speed', speedChips.node), dlRow, ccRow)
// Theater is for watching: nothing to save.
if (!host) ui.settings.append(setting('Size', sizeChips.node), setting('Save', acts(pngBtn, recordBtn)))
// A host's own part (Theater: what is next, and the running order).
host?.player(ui, () => advance(), playNow)

music.onChange(() => sync())
// A press on YouTube's own player, or on a headset's button, moves the show with it.
music.onPlayer((playing) => {
  // A recording owns the show, and plays the file: YouTube's player is put back to silence.
  if (recording || !transport) {
    if (playing) music.pause()
  } else if (playing) {
    // Given up, it is to be had after all. Turned off, it stays off. And it is to go with the show, wherever that has got to.
    if (auto.lost) setMuted(false)
    if (!transport.playing || auto.phase === 'held' || !musicOn()) play(true, true)
  }
  // Music that is to be heard holds the show by its stopping (`heed`). Turned off, it only keeps the time.
  else if (auto.phase === 'rest') pause()
})

/** Whose music it is, with the way to it. No line of it starts with a dot or a year, and a licence is not broken over two. */
function musicBy(): Node | string {
  const { credit = '', href } = perf?.soundtrack ?? {}
  const words = credit.replace(/ (?=· |\(\d{4}\)|BY\b|\d\.0\b)/g, '\u00a0').replace('BY-SA', 'BY\u2011SA')
  return href ? el('a', { href, target: '_blank', rel: 'noreferrer', title: credit }, [words]) : words
}

function sync(): void {
  const work = works.find((w) => w.work === current?.work) ?? null
  const busy = recording !== null
  const playing = transport?.playing ?? false
  /** It stands still until somebody presses play. */
  const held = auto.phase === 'held'
  const ready = perf !== null

  // The picture says nothing to a screen reader: the canvas is named, as an image, by the show's title and its own share
  // line (WCAG 1.1.1). The stage's controls stay outside it.
  const canvas = stageRoot.querySelector('canvas')
  if (canvas) {
    canvas.setAttribute('role', 'img')
    const name = current ? `${current.title}${current.about ? `: ${current.about}` : ''}` : 'The show'
    if (canvas.getAttribute('aria-label') !== name) canvas.setAttribute('aria-label', name)
  }

  // What is on.
  takeRow.hidden = works.length === 0
  // A work with one take has no takes to pick between: no row.
  if (!work || work.versions.length < 2) takeRow.hidden = true
  if (current) workList.set(current.work)
  workList.node.classList.toggle('disabled', busy)
  if (work && (takeChips.length !== work.versions.length || takeChips.some((c, i) => c.version !== work.versions[i]))) {
    takeChips = work.versions.map((version) => {
      const b = el('button', { type: 'button', title: version.note ?? (version.favorite ? `${version.label}, a favourite` : version.label) }, [version.label])
      if (version.favorite) b.append(icon(ICON.star))
      b.addEventListener('click', () => {
        if (version !== current && !recording) void open(version, true)
      })
      return { version, b }
    })
    takeRow.replaceChildren(...takeChips.map((c) => c.b))
  }
  for (const { version, b } of takeChips) {
    setOn(b, version === current)
    b.disabled = busy
  }
  // Under the title, whose music it is, and the way to it: as much as two lines hold, and all of it while the settings
  // are open. On the bar, the film, or the first of it.
  const credit = perf?.soundtrack?.credit ?? ''
  const line = busy ? `Recording · ${Math.round(recorded * 100)}%` : loading ? 'Loading…' : failed ? 'Would not load' : current?.film ?? credit.split(' · ')[0]
  ui.say(current?.title ?? 'Shows', line, busy || loading ? line : failed ? el('span', { class: 'bad' }, [`Would not load: ${failed}`]) : musicBy())
  note.textContent = loading || failed ? '' : current?.note ?? ''
  note.hidden = !note.textContent
  // The tab says what a link to it says (`share.ts`).
  document.title = host
    ? `${current ? `${current.title} · ` : ''}Theater · contraptions`
    : (current && shareCard(works, current.work, current.take)?.title) || 'Shows · contraptions'

  ui.show(busy ? 'stop' : playing && !held ? 'pause' : 'play', !ready && !busy)
  restartBtn.disabled = ui.scrub.disabled = !ready || busy
  lens.set(overview ? 'overview' : zoom ? 'zoom' : 'follow', !ready || busy)
  speedChips.set(speed)
  speedChips.disable(busy)
  doorBtn.disabled = busy
  dlRow.hidden = !perf?.dialogue
  dlChips.set(dialogue)
  dlChips.disable(busy)
  dlChips.node.title = 'The family’s words, in subtitles (D)'
  ccRow.hidden = !perf?.captions
  ccChips.set(captions)
  ccChips.node.title = 'Words for what the music does (C)'
  musicBtn.disabled = !hasMusic()
  remark(musicBtn, musicOn() ? ICON.sound : ICON.muted, 'Music')
  musicBtn.setAttribute('aria-pressed', String(musicOn()))
  musicBtn.title = musicOn()
    ? 'Turn the music off (M). The show keeps its time; a saved video keeps its music.'
    : auto.lost
      ? 'The music would not play, so the show runs silent. Try it again (M)'
      : hasMusic()
        ? 'Turn the music on (M)'
        : perf?.soundtrack
          ? 'The soundtrack would not load, so the show runs silent'
          : 'This version has no soundtrack'
  const silent = auto.lost || (!!perf?.soundtrack && !hasMusic())
  const noMusic = auto.lost || auto.why === 'failed' || auto.why === 'dry'
  const wanting = auto.why === 'dry' && begun ? 'The music has stopped coming.' : 'The music would not load.'
  ui.tell(saving.text
    || (silent
      ? 'The soundtrack would not load. The show runs silent, on the wall clock.'
      : held
        ? ownPress()
          ? 'The browser wants the press on YouTube’s own player. Press play there.'
          : auto.why === 'refused'
            ? 'The browser wants a press before it plays music. Press play.'
            : auto.why === 'stopped' || auto.why === 'interrupted'
              ? 'The music was stopped. Press play to go on.'
              : `${wanting} Press play to try again.`
        : music.fellBack()
          ? "YouTube would not play the music here, so the site's own copy is playing it."
          : hasMusic() && music.source() === 'youtube' && music.state() === 'loading'
            ? 'Loading the music from YouTube…'
            : ''), saving.text ? !!saving.bad : silent)

  // The stage's own word while there is no show on it, or no music to it. Not while there is the button to press, or to
  // show that it has been pressed: that says it.
  const waiting = stalled && !held && over.node.hidden
  stageNote.hidden = !current || !(loading || failed || waiting || noMusic)
  stageNote.classList.toggle('bad', !!failed)
  stageNote.classList.toggle('brief', auto.lost)
  // Under a host a failed take is passed over (`passOver`), so there is nothing to press: it says what comes instead.
  stageNoteText.textContent = failed
    ? `${current?.title ?? 'This show'} would not load.${passing ? ' On to the next…' : ''}`
    : loading
      ? `Loading ${current?.title ?? 'the show'}…`
      : auto.lost
        ? 'The music would not play. The show goes on without it.'
        : noMusic
          ? `${wanting}${passing ? ' On to the next…' : ''}`
          : 'Waiting for the music…'
  retryBtn.hidden = !failed || passing

  // Saving.
  sizeChips.set(size)
  sizeChips.disable(busy)
  const canRecord = recordingFormat(hasFile(perf)) !== null || recordingFormat(false) !== null
  pngBtn.disabled = !ready || busy
  recordBtn.disabled = !busy && (!ready || !canRecord)
  recordBtn.textContent = busy ? 'Stop' : 'Video'
  const length = perf ? clockText(perf.duration / speed) : ''
  recordBtn.title = busy
    ? 'Stop the recording. No file is kept.'
    : canRecord
    ? `The whole show as a video${hasFile(perf) ? ', picture and music' : ''}${credited() ? ', with its credits' : ', nothing written on it'}. It is played through once to be recorded, so it takes ${length}${speed === 1 ? '' : ` at ${speed}×`}.${perf?.soundtrack && !hasFile(perf) ? ' It is silent: the music plays from YouTube, which a recording cannot take.' : ''}`
    : 'Video export needs a browser that can record the canvas.'
}

/* ------------------------------------------------------------------ words over the stage */

/** Whether a video saved now has credits painted in: the show has them, and Overview (which has none) is off. */
function credited(): boolean {
  return !!perf?.titles && !overview
}

// End credits, where a show has them. A show's canvas sets no type, so the page sets them, over the composed
// frame (16:9, whole, centred on the stage), in its own face. Not in Overview. While a video is recorded its frame
// stands over the stage with the same cards painted in (`words.ts`), so these stand down.
const wordsLayer = el('div', { class: 'stage-words', 'aria-hidden': 'true' })
stageRoot.append(wordsLayer)
const wordCards = new Map<string, HTMLElement>()
/** A floored card's width per unit of its type, measured once as it is built. */
const cardWidths = new Map<string, number>()
/** Each such card's height per unit of its type, measured once like its width. */
const cardHeights = new Map<string, number>()
// The words a screen reader is to hear (`TitleCard.said`: a show's dialogue): the layer above is hidden from it, since
// its cards fade and blur, so each such card is spoken once, here, as it first comes up while the show plays at 1× or
// slower. Not on a scrub or a seek, nor faster than its own pace, so a reader is not flooded.
const saidLayer = el('div', { class: 'stage-said', 'aria-live': 'polite', 'aria-atomic': 'true' })
Object.assign(saidLayer.style, { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap' })
stageRoot.append(saidLayer)
const saidKeys = new Set<string>()
const cardText = (c: TitleCard): string => [c.role, ...c.names.map((n) => (typeof n === 'string' ? n : `${n[0]}, ${n[1]}`)), ...(c.notes ?? [])].filter(Boolean).join('. ')

function buildCard(c: TitleCard): HTMLElement {
  const node = el('div', { class: `${c.title ? 'card title' : 'card'}${c.plain ? ' plain' : ''}${c.dark ? ' dark' : ''}${c.shade ? ' shaded' : ''}${c.caption ? ' caption' : ''}` })
  if (c.shade) {
    node.style.setProperty('--shade', String(c.shade))
    node.append(el('div', { class: 'veil' }))
  }
  if (c.role) node.append(el('div', { class: 'role' }, [c.role]))
  for (const n of c.names) {
    if (typeof n === 'string') {
      node.append(el('div', { class: 'name' }, [n]))
      continue
    }
    const as = el('span', { class: 'as' }, [n[1]])
    if (n[2]) {
      // A colour, or 'slab:' and a colour for one who is not a ball.
      const slab = n[2].startsWith('slab:')
      const swatch = el('span', { class: slab ? 'swatch slab' : 'swatch' })
      swatch.style.background = slab ? n[2].slice(5) : n[2]
      as.prepend(swatch)
    }
    node.append(el('div', { class: 'cast' }, [el('span', { class: 'who' }, [n[0]]), as]))
  }
  c.notes?.forEach((n, i) => node.append(el('div', { class: i === c.notes!.length - 1 && !c.title && c.notes!.length > 2 ? 'note fine' : 'note' }, [n])))
  return node
}

function renderWords(t: number): void {
  const cards = perf?.titles && !overview && !recording ? perf.titles(t).filter((c) => !c.caption || captions) : []
  const live = new Set(cards.map((c) => c.key))
  for (const [key, node] of wordCards) {
    if (live.has(key)) continue
    node.remove()
    wordCards.delete(key)
    cardWidths.delete(key)
    cardHeights.delete(key)
  }
  for (const key of saidKeys) if (!live.has(key)) saidKeys.delete(key)
  for (const c of cards) {
    if (!c.said || saidKeys.has(c.key)) continue
    saidKeys.add(c.key)
    // Only at 1× or slower: a show's spoken words are timed to be heard whole at its own pace, and at 2× or 4× each
    // would cut the last off before a reader could finish it.
    if (transport?.playing && speed <= 1) saidLayer.textContent = typeof c.said === 'string' ? c.said : cardText(c)
  }
  if (!cards.length) return
  const W = stageRoot.clientWidth
  const H = stageRoot.clientHeight
  const fw = Math.min(W, (H * 16) / 9)
  const fh = (fw * 9) / 16
  wordsLayer.style.setProperty('--u', `${fh / 100}px`)
  for (const c of cards) {
    let node = wordCards.get(c.key)
    if (!node) {
      node = buildCard(c)
      wordsLayer.append(node)
      wordCards.set(c.key, node)
    }
    // Centred on its place, but kept on the stage: on a phone's short frame the small lines' 9px floor (styles.css) can
    // widen a card past the edge, so it slides in just far enough to keep a margin. A card that fits is where it was.
    node.style.left = `${placeCard((W - fw) / 2 + c.at[0] * fw, node.offsetWidth, W)}px`
    const lift = c.lift ? c.lift * Math.max(0, (H - fh) / 2) : 0
    const above = (perf?.tall ?? 0.5) * (H - fh)
    const top = above + (c.at[1] + (c.rise ?? 0) / 100) * fh - lift
    node.style.top = `${top}px`
    // `least` floors the card's own unit, after its `scale` (with no scale, as a floor on the frame's unit).
    let unit = Math.max((fh / 100) * (c.scale ?? 1), c.least ?? 0)
    if (unit !== fh / 100) node.style.setProperty('--u', `${unit}px`)
    else node.style.removeProperty('--u')
    // A card with a floor on its type, grown past the frame it was set for: never wider than the stage, and kept
    // inside its edges. (Cards without one are as they were.)
    // Its width goes as its unit (all its type is set in it), so it is measured once, as it is built, and worked
    // out from then on: no layout forced on every frame it is up.
    if (c.least) {
      const room = W * 0.94
      let perUnit = cardWidths.get(c.key)
      if (perUnit === undefined) {
        perUnit = node.offsetWidth / unit
        cardWidths.set(c.key, perUnit)
      }
      let wide = perUnit * unit
      if (wide > room) {
        unit *= room / wide
        wide = room
        node.style.setProperty('--u', `${unit}px`)
      }
      const half = wide / 2
      const x = (W - fw) / 2 + c.at[0] * fw
      node.style.left = `${Math.max(W * 0.03 + half, Math.min(W * 0.97 - half, x))}px`
      // And kept above the stage's foot: a card set low (a title in a widescreen's lower bar), grown on a short stage
      // (a phone held sideways), would run off the bottom. Its height goes as its unit too, measured once.
      let perUnitH = cardHeights.get(c.key)
      if (perUnitH === undefined) {
        perUnitH = node.offsetHeight / unit
        cardHeights.set(c.key, perUnitH)
      }
      const foot = H * 0.98 - perUnitH * unit
      if (top > foot) node.style.top = `${Math.max(0, foot)}px`
    }
    node.style.opacity = c.light.toFixed(3)
    // Out of focus as it comes and goes: it comes into focus as it comes up.
    node.style.filter = c.light > 0.995 ? '' : `blur(${((1 - c.light) * fh * 0.012).toFixed(2)}px)`
  }
}

/** Where the clock was on the frame before, so a loop coming round its seam is seen as a pass. */
let lastT = 0
/**
 * The music is the clock, so music that stops coming (a connection lost mid-show, YouTube buffering) holds the
 * picture with it. Playing, and the clock still for this long, the stage says it is waiting: a frozen picture with
 * nothing on it reads as broken. `stallT` and `stallSince` are where the clock last stood and since when.
 */
const STALL_MS = 1500
let stallT = -1
let stallSince = 0
let stalled = false
let raf = 0
/** Played through: at the end, or, for a loop, round its seam (a seek resets `lastT`, so a jump back is not one). */
function playedThrough(t: number): boolean {
  if (!transport) return false
  const through = transport.playing && (transport.loop ? t < lastT - transport.duration / 2 : t >= transport.duration)
  lastT = t
  return through
}
/** The one large button, up or away: at either end of a show that stands still, and wherever its music wants a press. */
function cover(t: number): void {
  const atEnd = !!transport && !transport.loop && t >= transport.duration
  // Players that are still to come take no press yet, though the show waits for one.
  const coming = auto.phase === 'held' && music.source() === 'youtube' && music.state() === 'loading'
  over.follow(auto, !!transport && !transport.playing && !recording && (t <= 0 || atEnd), coming)
  over.says(atEnd ? 'Play again' : 'Play')
}
function tick(): void {
  if (!alive) return
  auto.look()
  if (!transport) cover(0)
  else {
    const t = transport.now()
    music.follow(t)
    const still = transport.playing && t === stallT
    if (!still) {
      stallT = t
      stallSince = performance.now()
    }
    const nowStalled = still && performance.now() - stallSince > STALL_MS
    if (nowStalled !== stalled) {
      stalled = nowStalled
      // Nobody hears it, so nobody waits for it.
      if (stalled && muted) music.pause()
      sync()
    }
    if (playedThrough(t) && host) {
      advance()
      raf = requestAnimationFrame(tick)
      return
    }
    // A show stops at its end; a loop has none.
    if (transport.playing && !transport.loop && t >= transport.duration) {
      pause()
    }
    ui.at(t / transport.duration, clockText(t), clockText(transport.duration))
    cover(t)
    renderWords(t)
    followPanel(transport.playing)
  }
  raf = requestAnimationFrame(tick)
}
raf = requestAnimationFrame(tick)

// A tab in the background draws no frames, so `tick` never sees a show end there, and Theater, which is meant to be
// left on, stood silent after its first show until it was looked at again. Hidden, a slow timer watches for the end
// instead (the music keeps its own time meanwhile, `youtube.ts`), and the next show goes on as it would have.
const behind = host
  ? window.setInterval(() => {
      if (!alive || !document.hidden || !transport) return
      auto.look()
      if (playedThrough(transport.now())) advance()
    }, 500)
  : 0
// And one come back to is told, since its music may have been stopped while nobody looked.
const offReturn = onReturn(() => auto.returned())

/* ------------------------------------------------------------------ keys */

/** Keys that turn something on or off (or leave for Theater), which a held key must not keep doing. */
const HELD_ONCE = new Set([' ', 'Enter', 'p', 'm', 'c', 'd', 'o', 'z', 't'])
const onKey = (e: KeyboardEvent) => {
  if (!alive) return
  // Never shadow browser chrome (cmd+S, ctrl+R, ...).
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const t = e.target
  if (t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return
  if (t instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return
  // Letter keys are case-blind: Caps Lock must not silence P, M, C, D, O or Z.
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
  // A held toggle is one press: holding space started and stopped the show and its music over and over. Steps (the
  // arrows, [ and ], N) repeat.
  if (e.repeat && HELD_ONCE.has(key)) {
    if (key === ' ') e.preventDefault()
    return
  }
  if (key === 'p') {
    shell.toggle()
    return
  }
  // A recording owns the show until it is done or stopped.
  if (recording) return
  switch (key) {
    case ' ':
      e.preventDefault()
      toggle()
      break
    case 'Enter':
      // The press that the one large button is there for, wherever the keyboard is; but on a link it is for that.
      if (!over.node.hidden && !(t instanceof Element && t.closest('a'))) play(true)
      break
    case 'm':
      if (hasMusic()) setMuted(musicOn())
      break
    case 'c':
      if (perf?.captions) toggleCaptions()
      break
    case 'd':
      if (perf?.dialogue) toggleDialogue()
      break
    case 'o':
      if (perf) setOverview(!overview)
      break
    case 'z':
      if (perf) setZoom(!zoom)
      break
    case '1':
      setSpeed(1)
      break
    case '2':
      setSpeed(2)
      break
    case '4':
      setSpeed(4)
      break
    case '[':
      step(-1)
      break
    case ']':
      step(1)
      break
    case 'n':
      advance()
      break
    case 't':
      goThrough()
      break
    case 'Home':
      seek(0)
      break
    case 'ArrowRight':
      if (!transport) break
      pause()
      seek(transport.now() + (e.shiftKey ? 1 : 1 / 60))
      break
    case 'ArrowLeft':
      if (!transport) break
      pause()
      seek(transport.now() - (e.shiftKey ? 1 : 1 / 60))
      break
  }
}
window.addEventListener('keydown', onKey)

writeUrl()
sync()
if (current) void open(current, true)

// Dev handle for scripted capture.
if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).shows = {
    works,
    play,
    pause,
    seek,
    setSpeed,
    setMuted,
    setOverview,
    setZoom,
    open: (work: string, take: string | null = null) => {
      const v = pickVersion(works, work, take)
      return v ? open(v, false) : Promise.resolve()
    },
    now: () => transport?.now() ?? 0,
    report: () => music.report(),
    state: () => ({ version: current ? `${current.work}/${current.take}` : null, playing: transport?.playing ?? false, speed, muted, overview, zoom, phase: auto.phase, why: auto.why, lost: auto.lost, loading, failed, music: music.state(), source: music.source(), fellBack: music.fellBack(), heard: music.position(), duration: perf?.duration ?? 0, recording: recording !== null }),
    togglePanel: () => shell.toggle(),
    canvas: () => stageRoot.querySelector('canvas') as HTMLCanvasElement,
    /** Profiling (`hold`, `paintAt`): stop the live loop and paint one frame at `t` on demand. */
    hold: (on: boolean) => stage.hold(on),
    paintAt: (t: number) => stage.paintAt(t),
    /** The version that is up, at `t`, as a PNG data URL `w` × `h`: share cards and their contact sheets. */
    still: async (t: number, w: number, h: number) => {
      const blob = await stage.png({ label: 'card', w, h }, t)
      if (!blob) return null
      return await new Promise<string>((resolve) => {
        const r = new FileReader()
        r.onload = () => resolve(String(r.result))
        r.readAsDataURL(blob)
      })
    },
  }
}

  return () => {
    alive = false
    auto.rest()
    offReturn()
    window.clearTimeout(warmTimer)
    window.clearInterval(behind)
    window.clearTimeout(skipTimer)
    shell.hold(false)
    ui.destroy()
    cancelAnimationFrame(raf)
    stageRoot.removeEventListener('click', onStageClick)
    window.removeEventListener('keydown', onKey)
    recording?.abort()
    music.destroy()
    stage.destroy()
    if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).shows
  }
}

