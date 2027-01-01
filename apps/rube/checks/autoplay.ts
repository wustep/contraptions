/**
 * Headless checks for how the music starts, on every page whose picture moves to it (`src/ui/autoplay.ts`): that where
 * the browser lets it sound it plays, with no button; that where it does not the picture stands still under one; that
 * one press starts both; and that no picture ever goes on in a silence that nobody asked for.
 *
 * The players are the real ones, all five (a file, a loop, live music, YouTube's, and the Multiverse's recording), with
 * the real model over them and the real clock of a show. Only the browser is made up, and time. It does what browsers
 * do, at their strictest: a press counts for what is asked in the press itself, and for nothing asked after a wait. And
 * it can be made to do each of the things to music that have left a page silent with nothing to press. They are gone
 * through one at a time, and then at random, in whatever order they come.
 *
 *   npm run check:autoplay
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { makeRng } from '../../../src/core/rng'
import { Autoplay, DRY, STILL, onReturn } from '../../../src/ui/autoplay'
import { createPlayOver } from '../../../src/ui/play-over'
import { Sound } from '../src/multiverse/sound'
import { Transport } from '../src/shows/clock'
import type { SoundtrackSpec } from '../src/shows/registry'
import { createSoundtrack } from '../src/shows/soundtrack'

let failures = 0
function check(name: string, ok: boolean, detail = ''): void {
  if (ok) {
    console.log(`  ok   ${name}`)
    return
  }
  failures++
  console.log(`  FAIL ${name}${detail ? `   ${detail}` : ''}`)
}

/* ------------------------------------------------------------------ time */

const FRAME = 1000 / 60
let now = 0
let timers: { id: number; at: number; every: number; fn: () => void }[] = []
let ids = 0
const later = (every: boolean) => (fn: (...rest: unknown[]) => void, ms = 0, ...rest: unknown[]) => {
  timers.push({ id: ++ids, at: now + ms, every: every ? Math.max(1, ms) : 0, fn: () => fn(...rest) })
  return ids
}
const drop = (id?: number) => {
  timers = timers.filter((t) => t.id !== id)
}
/** Whatever has been promised is done. */
const settled = ((real) => () => new Promise<void>((resolve) => real(resolve)))(setImmediate)

/** Time goes by, a frame after another. A page that nobody is looking at is drawn no frames. */
async function pass(ms: number, page?: Page, each: () => void = () => {}): Promise<void> {
  for (const until = now + ms; now < until; ) {
    now += FRAME
    for (const t of timers.filter((x) => x.at <= now).sort((a, b) => a.at - b.at)) {
      if (!timers.includes(t)) continue
      if (t.every) t.at = now + t.every
      else drop(t.id)
      t.fn()
    }
    await settled()
    if (!world.hidden) page?.frame()
    await settled()
    each()
  }
}

/* ------------------------------------------------------------------ a browser */

/** What it does with music. */
interface World {
  /** A page may sound with no press behind it. */
  allowed: boolean
  /** Nothing of a recording is fetched until it is asked to play, as on an iPhone. */
  lazy: boolean
  /** Milliseconds until music comes; `Infinity`, never. And whether it can be seen to be coming. */
  late: number
  drips: boolean
  /** There is none at that address. Or what comes from it is something else, as from a network that wants a login first. */
  gone: boolean
  junk: boolean
  /** The one video that YouTube will not play here; the one that never gets further than buffering; and the milliseconds that any other does. */
  banned: string
  stuck: string
  buffers: number
  /** So many plays are yet to be cut short. */
  cuts: number
  /** What comes of a play otherwise: nothing at all; or it says that it plays, and stands still. */
  plays: 'well' | 'never answers' | 'stands still'
  /** Audio contexts do not wake, press or no press. */
  deaf: boolean
  /** An element told where to be before it has loaded begins at its beginning all the same. */
  forgets: boolean
  hidden: boolean
  /** It was opened in a tab behind, and nobody has looked at it yet: Chromium fetches no music for it until somebody does. */
  unseen: boolean
}
const FINE: World = { allowed: true, lazy: false, late: 60, drips: false, gone: false, junk: false, banned: '', stuck: '', buffers: 200, cuts: 0, plays: 'well', deaf: false, forgets: false, hidden: false, unseen: false }
let world: World = { ...FINE }
/** A hand is on the page, and what is asked now is asked in the press. */
let pressing = false
let elements: PaperAudio[] = []
let players: PaperPlayer[] = []
/** What is sounding out of the audio context, which is one for the life of a page; and how that is doing. */
let sources = new Set<object>()
let context = { running: false, at: 0, since: 0 }

const named = (name: string) => Object.assign(new Error(name), { name })

class Ears {
  private ears = new Map<string, Set<(e: object) => void>>()
  addEventListener = (type: string, fn: (e: object) => void) => void (this.ears.get(type) ?? this.ears.set(type, new Set()).get(type)!).add(fn)
  removeEventListener = (type: string, fn: (e: object) => void) => void this.ears.get(type)?.delete(fn)
  send(type: string, e: object = {}): void {
    for (const fn of [...(this.ears.get(type) ?? [])]) fn(e)
  }
  deafen = () => this.ears.clear()
}

/** An audio element, by the book, and by what the three browsers add to it. */
class PaperAudio extends Ears {
  seeking = false
  muted = false
  playbackRate = 1
  loop = false
  hidden = false
  error: object | null = null
  readyState = 0
  duration = NaN
  ended = false
  private url = ''
  private stopped = true
  private loud = 1
  private time = 0
  private since = 0
  private loads = 0
  private coming = -1
  private seeks = 0
  /** It has been played in a press, and may sound from then on. */
  private free = false
  private asking: { yes: () => void; no: (e: Error) => void }[] = []

  constructor(url = '') {
    super()
    elements.push(this)
    if (url) this.src = url
  }
  setAttribute(): void {}
  removeAttribute(): void {
    this.url = ''
  }
  remove(): void {}
  get going(): boolean {
    return !this.stopped && this.readyState > 2 && !this.seeking && world.plays !== 'stands still'
  }
  get sounds(): boolean {
    return this.going && !this.muted && this.loud > 0 && !this.url.startsWith('data:')
  }
  private run(): void {
    if (this.going) {
      this.time += ((now - this.since) / 1000) * this.playbackRate
      if (this.time >= this.duration) {
        if (this.loop) this.time %= this.duration
        else [this.time, this.ended, this.stopped] = [this.duration, true, true]
      }
    }
    this.since = now
  }
  private cut(why: string): void {
    for (const a of this.asking.splice(0)) a.no(named(why))
  }
  get paused(): boolean {
    this.run()
    return this.stopped
  }
  get src(): string {
    return this.url
  }
  set src(url: string) {
    this.url = url
    this.load()
  }
  get volume(): number {
    return this.loud
  }
  set volume(v: number) {
    // WebKit and Firefox let an element that is turned all the way down play by itself. And stop it as it is turned up.
    if (!this.loud && v && !world.allowed && !this.free) this.pause()
    this.loud = v
  }
  get currentTime(): number {
    this.run()
    return this.time
  }
  set currentTime(t: number) {
    this.run()
    this.time = t
    this.ended = false
    if (!this.readyState) {
      if (world.forgets) this.time = 0
      return
    }
    this.seeking = true
    const mine = ++this.seeks
    setTimeout(() => {
      if (mine !== this.seeks) return
      this.run()
      this.seeking = false
    }, 40)
  }
  load(): void {
    this.cut('AbortError')
    this.loads++
    this.seeks++
    Object.assign(this, { stopped: true, readyState: 0, duration: NaN, error: null, seeking: false, ended: false, time: 0 })
    if (!world.lazy) this.come()
  }
  private come(): void {
    const mine = this.loads
    if (!this.url || this.coming === mine) return
    this.coming = mine
    const here = /^(data|blob):/.test(this.url)
    let at = now + (here ? 5 : world.late)
    // A line that is dead stays dead: what it was to bring has to be sent for again.
    if (at === Infinity) return
    const wait = () => {
      if (mine !== this.loads) return
      if (world.unseen) at = now + 400
      if (now < at) {
        if (world.drips) this.send('progress')
        setTimeout(wait, Math.min(400, at - now))
      } else if (here ? this.url.startsWith('blob:junk') : world.gone || world.junk) {
        this.error = {}
        this.cut('NotSupportedError')
        this.send('error')
      } else {
        this.run()
        Object.assign(this, { readyState: 4, duration: this.url.startsWith('data:') ? 0.05 : LONG })
        if (!world.forgets) this.send('loadedmetadata')
        this.send('canplay')
        for (const a of this.asking.splice(0)) a.yes()
      }
    }
    wait()
  }
  play(): Promise<void> {
    this.run()
    if (world.cuts) {
      world.cuts--
      return Promise.reject(named('AbortError'))
    }
    if (world.plays === 'never answers') return new Promise(() => {})
    if (!world.allowed && !pressing && !this.free && this.loud) return Promise.reject(named('NotAllowedError'))
    if (pressing) this.free = true
    if (this.error) return Promise.reject(named('NotSupportedError'))
    if (this.ended) [this.ended, this.time] = [false, 0]
    if (this.stopped) setTimeout(() => this.send('play'), 0)
    this.stopped = false
    this.come()
    return this.readyState > 2 ? Promise.resolve() : new Promise((yes, no) => this.asking.push({ yes, no }))
  }
  pause(): void {
    this.run()
    if (this.stopped) return
    this.stopped = true
    this.cut('AbortError')
    this.send('pause')
  }
  /** A call, the lock screen, another app: it is stopped, and wants a press before it may sound again. */
  taken(): void {
    this.pause()
    this.free = false
  }
}

/** An audio context. There is only the one, and whether it runs is the page's (`context`): the module keeps it for good. */
class PaperContext {
  baseLatency = 0
  destination = {}
  constructor() {
    context.running ||= (world.allowed || pressing) && !world.deaf
    context.since = now
  }
  get state(): string {
    return context.running ? 'running' : 'suspended'
  }
  get currentTime(): number {
    if (context.running) context.at += (now - context.since) / 1000
    context.since = now
    return context.at
  }
  resume(): Promise<void> {
    void this.currentTime
    // It does not say no. It says nothing.
    if (world.deaf || !(world.allowed || pressing)) return new Promise(() => {})
    context.running = true
    return Promise.resolve()
  }
  decodeAudioData = async () => ({})
  createGain = () => ({ gain: { value: 1, setTargetAtTime() {} }, connect: (to: unknown) => to, disconnect() {} })
  createBufferSource() {
    const source = { connect() {}, disconnect() {}, start: () => void sources.add(source), stop: () => void sources.delete(source) }
    return source
  }
}

/** YouTube's player, as far as the page hears of it. It says where it is four times a second. */
class PaperPlayer {
  private state = -1
  private time = 0
  private since = 0
  private quiet = false
  private free = false
  private loaded = 0.1
  private readonly id: string
  private readonly banned: boolean
  private readonly on: Record<string, (e: { data: number }) => void>

  constructor(_: unknown, { videoId, events }: { videoId: string; events: Record<string, (e: { data: number }) => void> }) {
    players.push(this)
    this.on = events
    this.id = videoId
    this.banned = videoId === world.banned
    if (world.late < Infinity && !world.gone) setTimeout(() => this.on.onReady({ data: 0 }), 300 + world.late)
    // It says so as it comes up. Or it is ready first, and may have been asked to play by the time it does.
    if (world.gone || this.banned) setTimeout(() => this.on.onError({ data: 150 }), world.gone ? 300 : 900)
  }
  get sounds(): boolean {
    return this.state === 1 && !this.quiet && world.plays !== 'stands still'
  }
  private run(): void {
    if (this.state === 1 && world.plays !== 'stands still') this.time += (now - this.since) / 1000
    this.since = now
  }
  private becomes(state: number): void {
    this.run()
    if (state === this.state) return
    this.state = state
    setTimeout(() => this.state === state && this.on.onStateChange({ data: state }), 10)
  }
  playVideo(): void {
    if (world.plays === 'never answers' || this.banned) return
    if (!world.allowed && !pressing && !this.free && !this.quiet) return void setTimeout(() => this.on.onAutoplayBlocked({ data: 0 }), 50)
    if (pressing) this.free = true
    if (this.state === 1) return
    this.becomes(3)
    let from = now
    const wait = () => {
      if (this.state !== 3) return
      if (world.unseen || world.stuck === this.id) from = now
      if (now - from >= world.buffers) return this.becomes(1)
      if (world.drips) this.loaded += 0.001
      setTimeout(wait, Math.min(200, from + world.buffers - now))
    }
    wait()
  }
  pauseVideo(): void {
    if (this.state === 1 || this.state === 3) this.becomes(2)
  }
  taken(): void {
    this.pauseVideo()
    this.free = false
  }
  /** The viewer's own hand on it. The page hears nothing of that, but how it is doing. */
  tap(): void {
    this.free = true
    this.playVideo()
  }
  seekTo(t: number): void {
    this.run()
    this.time = t
  }
  getCurrentTime(): number {
    this.run()
    return Math.floor(this.time * 4) / 4
  }
  getPlayerState = () => this.state
  getDuration = () => LONG
  getVideoLoadedFraction = () => this.loaded
  getPlaybackRate = () => 1
  mute = () => void (this.quiet = true)
  unMute = () => void (this.quiet = false)
  getIframe = () => ({ title: '' })
  setPlaybackRate(): void {}
  setVolume(): void {}
  destroy = () => void (this.state = -1)
}

const node = () => ({ className: '', hidden: false, firstElementChild: {}, classList: { add() {}, remove() {}, toggle() {} }, append() {}, replaceChildren() {}, remove() {}, addEventListener() {}, getAttribute() {}, setAttribute() {} })
const page = new Ears()
/** What the browser has been given to remember. */
const store = new Map<string, string>()
Object.assign(page, { body: node(), head: node(), createElement: node })
Object.defineProperty(page, 'hidden', { get: () => world.hidden })
/** Seconds that a recording lasts, or a video. */
const LONG = 400

performance.now = () => now
const win = new Ears()
const globals = {
  document: page, window: globalThis, localStorage: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => void store.set(key, value) }, navigator: {}, location: { origin: '' }, Audio: PaperAudio, AudioContext: PaperContext, YT: { Player: PaperPlayer },
  addEventListener: win.addEventListener, removeEventListener: win.removeEventListener,
  setTimeout: later(false), setInterval: later(true), clearTimeout: drop, clearInterval: drop, requestAnimationFrame: later(false),
  fetch: () => new Promise((yes) => (world.late < Infinity ? setTimeout(() => yes({ ok: !world.gone, blob: async () => ({ arrayBuffer: async () => new ArrayBuffer(0) }) }), world.late + 200) : 0)),
}
for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
let blobs = 0
URL.createObjectURL = () => `blob:${world.junk ? 'junk-' : ''}${++blobs}`
URL.revokeObjectURL = () => {}
// What the players have to say of all this is for a console that somebody is looking at.
console.warn = () => {}

/* ------------------------------------------------------------------ the pages */

interface Page {
  auto: Autoplay
  frame(): void
  /** The large button, or Space. And the music's own, which has music tried again that was gone on without. */
  press(): void
  again(): void
  /** Theater's next show. */
  next?(spec: SoundtrackSpec): void
  /** Where its picture is, in seconds; and its music, where that is the picture's clock. */
  at(): number
  /** There is no more to hear where it is. */
  over(): boolean
  seek?(t: number): void
  speed?(by: number): void
  /** A show's sound turned off. */
  mute?(): void
  /** A pause by hand, or the end of one. */
  pause(on: boolean): void
}

/** A show, as the player has it (`player.ts`). In Theater it is looked at in the background too, every so many milliseconds. */
function show(spec: SoundtrackSpec, duration = LONG, theater = 0): Page {
  const music = createSoundtrack(node() as never)
  const transport: Transport = new Transport({ duration, heard: () => music.position(), waits: () => auto.waits, loop: !!spec.loop })
  const auto: Autoplay = new Autoplay({
    ask: (how) => music.play(transport.now(), how),
    pulse: () => music.pulse(),
    changed: () => auto.lost && music.pause(),
  })
  onReturn(() => auto.returned())
  if (theater) setInterval(() => world.hidden && auto.look(), theater)
  music.onPlayer((playing) => playing && (!transport.playing || auto.phase === 'held') && self.press())
  music.load(spec)
  transport.play()
  auto.want()
  const self: Page = {
    auto,
    frame() {
      auto.look()
      music.follow(transport.now())
    },
    press() {
      transport.play()
      if (!auto.lost) auto.want(true)
    },
    again() {
      auto.lost = false
      if (transport.playing) auto.want(true)
    },
    next(spec) {
      auto.anew()
      music.load(null)
      music.load(spec)
      transport.seek(0)
      auto.want()
    },
    at: () => transport.now(),
    over: () => music.pulse().state === 'over',
    seek(t) {
      music.seek(transport.seek(t))
      if (transport.playing && auto.phase === 'playing' && music.pulse().state === 'stopped') auto.want(true)
    },
    speed(by) {
      transport.setSpeed(by)
      music.setSpeed(by)
    },
    mute() {
      music.setMuted(true)
      auto.rest()
    },
    pause(on) {
      if (!on) return this.press()
      transport.pause()
      music.pause()
      auto.rest()
    },
  }
  return self
}

/** And the Multiverse, as its page has it (`multiverse/main.ts`). */
function multiverse(): Page {
  const sound: Sound = new Sound(() => {}, () => paused && sound.hold((paused = false)))
  let at = 0
  let paused = false
  sound.start()
  return {
    auto: sound.auto,
    frame() {
      sound.look()
      if (!paused && !sound.auto.waits) at += FRAME / 1000
    },
    press: () => (paused ? undefined : sound.press()),
    again: () => sound.toggle(),
    at: () => at,
    over: () => false,
    pause: (on) => sound.hold((paused = on)),
  }
}

let songs = 0
/** Each on its own address: what has been fetched is kept, for the life of a page. */
const src = () => `song-${++songs}.mp3`
const live = { start: async () => ((live) => ({ output: { connect: (to: unknown) => to }, play: () => void sources.add(live), stop: () => void sources.delete(live), dispose: () => void sources.delete(live) }))({}), render: async () => src() }
const PAGES = {
  'a file': () => show({ src: src() }),
  'a loop': () => show({ src: src(), loop: 30 }, 30),
  'live music': () => show({ live: live as never }),
  YouTube: () => show({ youtube: [{ id: 'video' }] }),
  'the Multiverse': multiverse,
}
type Kind = keyof typeof PAGES
const KINDS = Object.keys(PAGES) as Kind[]

/** Come to a page, in a browser that has never been on it. */
function arrive(kind: Kind, ways: Partial<World> = {}, made: () => Page = PAGES[kind]): Page {
  timers = []
  elements = []
  players = []
  sources = new Set()
  world = { ...FINE, ...ways }
  context = { running: world.allowed && !world.deaf, at: 0, since: now }
  page.deafen()
  win.deafen()
  return made()
}
const sounds = (): boolean => elements.some((a) => a.sounds) || players.some((p) => p.sounds) || (context.running && sources.size > 0)
/** With a hand on the page. */
function byHand(what: () => void): void {
  pressing = true
  what()
  pressing = false
}
const press = (p: Page) => byHand(() => p.press())
/** And with one on the music itself: a headset's button, a phone's lock screen, YouTube's own player. */
const headset = () => byHand(() => (players.at(-1) ? players.at(-1)!.tap() : void elements.find((a) => a.src && !a.src.startsWith('data:'))!.play()))
/** The phone takes the sound for something else. What plays by itself once may not do so again. */
function takeAway(): void {
  for (const a of [...elements, ...players]) a.taken()
  void new PaperContext().currentTime
  context.running = world.allowed = false
}
function look(at: boolean): void {
  world.hidden = !at
  if (at) world.unseen = false
  page.send('visibilitychange')
}

/** What there is in front of whoever has come. */
type Found = 'plays' | 'held' | 'waits' | 'goes on without' | 'GOES ON IN SILENCE' | 'PLAYS WITH A BUTTON UP' | 'SOUNDS WITHOUT ITS PICTURE'
async function watch(p: Page, ms = 1500): Promise<Found> {
  let [heard, button, frames] = [0, 0, 0]
  const from = p.at()
  await pass(ms, p, () => {
    frames++
    if (sounds()) heard++
    if (p.auto.phase === 'held') button++
  })
  const moves = Math.abs(p.at() - from) > 0.2
  const sound = heard > frames / 2
  const up = button > frames / 2
  if (sound) return !moves ? 'SOUNDS WITHOUT ITS PICTURE' : up ? 'PLAYS WITH A BUTTON UP' : 'plays'
  if (moves) return p.auto.lost && !up ? 'goes on without' : 'GOES ON IN SILENCE'
  return up ? 'held' : 'waits'
}

/* ------------------------------------------------------------------ one thing at a time */

/** A way for it to go: what is found; and what is found after a press, with what is put right before that. */
interface Case {
  ways?: Partial<World>
  /** Done to it once it has been playing for a time. */
  then?: (p: Page) => Promise<void> | void
  /** Seconds before it is looked at. */
  after?: number
  finds: Found
  mend?: Partial<World>
  pressed?: Found
  /** Those that find a way of their own round it, or take longer over it; and those that it cannot happen to. */
  but?: Partial<Record<Kind, Partial<Case> | null>>
}
const away = (phone: boolean) => async (p: Page) => {
  look(false)
  if (phone) takeAway()
  await pass(5000, p)
  look(true)
}
/** YouTube's players have fifteen seconds to come. */
const CASES: Record<string, Case> = {
  'where sound is allowed it plays': { finds: 'plays' },
  'with the music five seconds away the picture waits for it, with nothing to press': { ways: { late: 5000 }, finds: 'waits', but: { 'live music': { finds: 'plays' } } },
  'and then they go together': { ways: { late: 5000 }, after: 7, finds: 'plays' },
  'a slow line that is seen to bring it is waited for': { ways: { late: 25000, drips: true }, after: 20, finds: 'waits', but: { YouTube: { ways: { buffers: 25000, drips: true } }, 'live music': { finds: 'plays' } } },
  'where a press is wanted it is held, and one press starts both': { ways: { allowed: false }, finds: 'held', pressed: 'plays' },
  'so it is on an iPhone, where nothing is fetched until it is asked to play': { ways: { allowed: false, lazy: true }, finds: 'held', pressed: 'plays' },
  'and on a slow line, from the same press': { ways: { allowed: false, late: 4000 }, finds: 'held', after: 1, pressed: 'plays', but: { YouTube: { after: 6 } } },
  'a play that is cut short is asked for again by itself': { ways: { cuts: 1 }, finds: 'plays' },
  'one that is cut short every time is held': { ways: { cuts: 99 }, finds: 'held', mend: { cuts: 0 }, pressed: 'plays', but: { 'live music': { finds: 'plays', pressed: 'plays' }, YouTube: { finds: 'plays', pressed: 'plays' } } },
  'a play that never answers is held': { ways: { plays: 'never answers' }, finds: 'held', mend: { plays: 'well' }, pressed: 'plays', but: { 'live music': { finds: 'plays', pressed: 'plays' }, YouTube: { after: 11 } } },
  'one that says it plays, and stands still, is held': { ways: { plays: 'stands still' }, finds: 'held', mend: { plays: 'well' }, pressed: 'plays', but: { 'a loop': { finds: 'plays', pressed: 'plays' }, 'live music': { finds: 'plays', pressed: 'plays' }, YouTube: { after: 75 } } },
  'music that never comes is held, and sent for again': { ways: { late: Infinity }, after: 11, finds: 'held', mend: { late: 60 }, pressed: 'plays', but: { 'live music': { finds: 'plays', pressed: 'plays' }, YouTube: { after: 16 } } },
  'so is music that is not there': { ways: { gone: true }, finds: 'held', mend: { gone: false }, pressed: 'plays', but: { 'live music': { finds: 'plays', pressed: 'plays' } } },
  // YouTube's players are sent for in that press, and come too late to be played in it.
  'where a press is wanted as well, that one press sends for it again': { ways: { allowed: false, gone: true }, finds: 'held', mend: { gone: false }, pressed: 'plays', but: { YouTube: { pressed: 'held' } } },
  'what came in place of it is not tried over and over': { ways: { junk: true }, finds: 'held', but: { 'a loop': null, 'live music': null, YouTube: null }, mend: { junk: false }, pressed: 'plays' },
  'and if it is not there for the asking either, the picture goes on without it': { ways: { gone: true }, finds: 'held', pressed: 'goes on without', but: { 'live music': { finds: 'plays', pressed: 'plays' } } },
  'an audio context that will not wake is gone round': { ways: { deaf: true }, finds: 'plays', but: { 'live music': { finds: 'held', pressed: 'plays' } } },
  'stopped by a call, it is held, and a press goes on from there': { then: takeAway, finds: 'held', pressed: 'plays' },
  'left and come back to on a phone, which stops it and wants a press, it is held': { then: away(true), finds: 'held', pressed: 'plays' },
  'left and come back to where nothing stops it, it plays': { then: away(false), finds: 'plays' },
  'stopped while nobody looked, where it may start again by itself, it does': {
    then: async (p) => {
      look(false)
      takeAway()
      world.allowed = true
      await pass(5000, p)
      look(true)
    },
    finds: 'plays',
  },
  'come to in the background and refused there, it is asked for again once somebody looks': {
    ways: { allowed: false, hidden: true },
    then: async (p) => {
      await pass(3000, p)
      world.allowed = true
      look(true)
    },
    finds: 'plays',
  },
}

async function oneAtATime(): Promise<void> {
  for (const [name, all] of Object.entries(CASES)) {
    const wrong: string[] = []
    let n = 0
    for (const kind of KINDS) {
      const but = all.but?.[kind]
      if (but === null) continue
      const { ways, then, after = 3, finds, mend, pressed } = { ...all, ...but }
      n++
      const p = arrive(kind, ways)
      await pass(after * 1000, p)
      const was = p.at()
      if (then) {
        await then(p)
        await pass(3000, p)
      }
      const found = await watch(p)
      if (found !== finds) wrong.push(`${kind} ${found}, not ${finds}`)
      // Held on the way in, it has not stirred from its start; and held later, not from about where it was stopped.
      if (found === 'held' && Math.abs(p.at() - was) > 0.7) wrong.push(`${kind} went on to ${p.at().toFixed(2)} from ${was.toFixed(2)}`)
      if (found === 'held' && !then && p.at() > 0.01) wrong.push(`${kind} began by itself, as far as ${p.at().toFixed(2)}`)
      if (!pressed) continue
      Object.assign(world, mend)
      press(p)
      await pass(5000, p)
      const next = await watch(p)
      if (next !== pressed) wrong.push(`${kind}, pressed, ${next}, not ${pressed}`)
    }
    check(`${name} (${n})`, !wrong.length, wrong.join('; '))
  }
}

/* ------------------------------------------------------------------ and the finer points */

async function finerPoints(): Promise<void> {
  {
    // The button is up as soon as the browser has said no, and the picture is not seen to move before that.
    const slow: string[] = []
    for (const kind of KINDS) {
      const p = arrive(kind, { allowed: false })
      let at = Infinity
      const from = now
      await pass(1000, p, () => {
        if (p.auto.phase === 'held') at = Math.min(at, now - from)
      })
      if (at > 100) slow.push(`${kind} ${at.toFixed()} ms`)
    }
    check('a no is taken at once: the button is up within a tenth of a second', !slow.length, slow.join('; '))
  }
  {
    const early: string[] = []
    for (const kind of KINDS) for (const late of [60, 900, 5000]) {
      const p = arrive(kind, { late })
      let [sounded, moved, up] = [NaN, NaN, false]
      await pass(late + 3000, p, () => {
        if (sounds() && !sounded) sounded = now
        if (p.at() > 0 && !moved) moved = now
        up ||= p.auto.phase === 'held'
      })
      if (!(moved >= sounded && moved - sounded < 300) || up) early.push(`${kind} at ${late}: ${(moved - sounded).toFixed()} ms after${up ? ', with a button' : ''}`)
    }
    check('where it is allowed the picture sets off as the music does, and never before it, with no button on the way', !early.length, early.join('; '))
  }
  {
    // It says that it plays, and its clock stands until the headphones have woken. Nothing is the matter.
    const flashed: string[] = []
    for (const kind of ['a file', 'YouTube', 'the Multiverse'] as const) {
      const p = arrive(kind, { plays: 'stands still' })
      let up = false
      await pass(2200, p, () => (up ||= p.auto.phase === 'held'))
      world.plays = 'well'
      await pass(1500, p, () => (up ||= p.auto.phase === 'held'))
      if (up || (await watch(p)) !== 'plays') flashed.push(`${kind} ${up ? 'had a button' : p.auto.phase}`)
    }
    check('music that takes two seconds to be heard, as by headphones that have to wake, shows no button either', !flashed.length, flashed.join('; '))
  }
  {
    // Two seconds of nothing at the head of a loop are its beginning, and not the last two of it come round.
    const p = arrive('a loop', { forgets: true, deaf: true }, () => show({ src: src(), loop: 30, offset: 2 }, 30))
    let furthest = 0
    await pass(4000, p, () => (furthest = Math.max(furthest, p.at())))
    check('a loop that has to begin with its lead-in begins there, and not at its end', furthest > 1 && furthest < 4, `got to ${furthest.toFixed(1)} s`)
  }
  {
    // From the press until it is heard there is something to see of it, and it is not lost for being slow.
    const p = arrive('a file', { allowed: false, late: 9000, drips: true })
    await pass(1000, p)
    press(p)
    await pass(1000, p)
    const felt = p.auto.phase === 'asking' && p.auto.pressed
    for (let n = 0; n < 6; n++) {
      press(p)
      await pass(900, p)
    }
    const kept = !p.auto.lost
    await pass(4000, p)
    check('a press is known to have been felt until the music is heard, and tapping at a slow line does not lose it', felt && kept && (await watch(p)) === 'plays', `felt ${felt}, kept ${kept}, ${p.auto.phase} ${p.auto.why}`)
  }
  {
    const p = arrive('a file', { allowed: false })
    await pass(500, p)
    world.plays = 'stands still'
    const seen: string[] = []
    for (let n = 0; n < 3; n++) {
      press(p)
      await pass(STILL + 200, p)
      seen.push(p.auto.phase)
    }
    check('a press that comes to nothing has the button up again, and the third lets the picture go on', seen.join() === 'held,held,rest' && p.auto.lost && (await watch(p)) === 'goes on without', seen.join())
  }
  {
    // What is counted is the time that somebody has sat there.
    const p = arrive('a file', { late: Infinity })
    const held = () => p.auto.phase === 'held'
    let sat = 0
    while (sat < 3 * DRY) {
      await pass(4000, p, () => {
        if (!held()) sat += FRAME
      })
      if (held()) break
      look(false)
      await pass(2000, p)
      look(true)
      press(p)
    }
    check('nor is a dead line waited on for longer for tapping at it, or for going away and coming back', sat < DRY + 500, `${(sat / 1000).toFixed(1)} s`)
  }
  {
    // YouTube says that it plays and its time stands: an advert. Sent elsewhere meanwhile, its time is another, and no sound.
    const p = arrive('YouTube', { plays: 'stands still' })
    await pass(4000, p)
    const before = p.auto.phase
    p.seek!(50)
    await pass(500, p)
    check('music that is put somewhere else is not taken to have been heard', before === 'asking' && p.auto.phase === 'asking' && p.at() === 50, `${before}, ${p.auto.phase} at ${p.at().toFixed(2)}`)
  }
  {
    // A video paused on YouTube's own player, and then played there.
    const p = arrive('YouTube')
    await pass(4000, p)
    players[0].pauseVideo()
    await pass(1500, p)
    const held = await watch(p)
    players[0].playVideo()
    await pass(1500, p)
    check('music that is started again from elsewhere takes the picture with it, and the button away', held === 'held' && (await watch(p)) === 'plays', `${held}, ${p.auto.phase}`)
  }
  {
    const wrong: string[] = []
    for (const kind of KINDS) {
      const p = arrive(kind)
      await pass(3000, p)
      p.pause(true)
      await pass(2000, p)
      const rests = await watch(p)
      pressing = true
      p.pause(false)
      pressing = false
      await pass(1500, p)
      const goes = await watch(p)
      if (rests !== 'waits' || goes !== 'plays') wrong.push(`${kind} ${rests}, ${goes}`)
    }
    check('a pause by hand is no stop: there is no button for it, and both go on from there', !wrong.length, wrong.join('; '))
  }
  {
    // A page that is busy hears of two presses at once, and only then of what came of the first.
    const wrong: string[] = []
    for (const kind of KINDS) for (const last of [true, false]) {
      const p = arrive(kind)
      await pass(3000, p)
      if (last) byHand(() => p.pause(true))
      await pass(1000, p)
      byHand(() => p.pause(!last))
      byHand(() => p.pause(last))
      await pass(1000, p)
      const then = await watch(p)
      if (then !== (last ? 'waits' : 'plays')) wrong.push(`${kind}, ${last ? 'on and off' : 'off and on'}: ${then}`)
    }
    check('of two presses on the heels of each other, the last is what is done', !wrong.length, wrong.join('; '))
  }
  {
    // The button itself, as the page has it: for whatever is slow to come by itself, and after every pause by hand.
    const flashed: string[] = []
    for (const kind of KINDS) for (const slow of [200, 900, 2500]) {
      const p = arrive(kind, { late: slow, buffers: slow })
      const over = createPlayOver(() => {})
      let up = 0
      const each = () => {
        over.follow(p.auto)
        if (!over.node.hidden) up++
      }
      await pass(slow + 2000, p, each)
      for (let n = 0; n < 2; n++) {
        byHand(() => p.pause(true))
        await pass(1000, p, each)
        byHand(() => p.pause(false))
        await pass(slow + 2000, p, each)
      }
      if (up || (await watch(p)) !== 'plays') flashed.push(`${kind} at ${slow}: up for ${up} frames, ${p.auto.phase}`)
    }
    check('nor is the button seen for a moment where sound is allowed, on the way in or after a pause', !flashed.length, flashed.join('; '))
  }
  {
    const wrong: string[] = []
    for (const kind of KINDS.filter((k) => k !== 'live music')) for (const ways of [{ gone: true }, { late: Infinity }]) {
      const p = arrive(kind, ways)
      await pass(17000, p)
      press(p)
      await pass(17000, p)
      const given = p.auto.lost
      byHand(() => p.pause(true))
      await pass(1000, p)
      byHand(() => p.pause(false))
      const from = p.at()
      await pass(500, p)
      const went = p.at() - from
      const goes = await watch(p)
      Object.assign(world, FINE)
      byHand(() => p.again())
      await pass(5000, p)
      // The same that came to nothing is not tried again: it is sent for.
      const back = await watch(p)
      if (!given || went < 0.4 || goes !== 'goes on without' || back !== 'plays') wrong.push(`${kind} ${Object.keys(ways)[0]}: given up ${given}, ${went.toFixed(2)} s in the half second after, ${goes}; turned on again, ${back}`)
    }
    check('music that was given up is not waited for again after every pause, and is there when it is turned on again', !wrong.length, wrong.join('; '))
  }
  {
    // A Multiverse that was gone on without its music is not to be a silent one from then on, with nothing to press.
    const wrong: string[] = []
    const next = () => new Sound(() => {}, () => {}).sounds
    const ways: [string, Partial<World>, Autoplay['phase'], boolean][] = [
      ['slow to come', { late: 9000, drips: true }, 'asking', true], ['kept back', { allowed: false }, 'held', true], ['heard', {}, 'playing', false], ['paused by hand', {}, 'rest', false],
    ]
    for (const [what, line, phase, again] of ways) {
      store.clear()
      const p = arrive('the Multiverse', line)
      await pass(2000, p)
      if (phase === 'rest') byHand(() => p.pause(true))
      if (p.auto.phase !== phase) wrong.push(`${what}: it is ${p.auto.phase}`)
      byHand(() => p.again())
      if (p.auto.phase !== 'rest') wrong.push(`${what}, and turned off: it is ${p.auto.phase}`)
      if (next() !== again) wrong.push(`${what}, and turned off: the next visit ${again ? 'is silent' : 'plays'}`)
      byHand(() => p.again())
      if (!next()) wrong.push(`${what}, turned off and on again: the next visit is silent`)
    }
    // And what was kept before this was so may have been pressed to have it heard.
    store.clear()
    store.set('multiverse:sound', 'off')
    if (!next()) wrong.push('turned off before this: silent for good')
    store.clear()
    check('music that is heard and turned off stays off on the next visit; to go on without it while all of it waits is for that visit', !wrong.length, wrong.join('; '))
  }
  {
    // Theater looks at its music in the background too.
    const wrong: string[] = []
    const specs = { 'a file': () => ({ src: src() }), 'a loop': () => ({ src: src(), loop: 30 }), YouTube: () => ({ youtube: [{ id: 'video' }] }) }
    for (const [kind, spec] of Object.entries(specs) as [Kind, () => SoundtrackSpec][]) for (const allowed of [true, false]) {
      const p = arrive(kind, { allowed, hidden: true, unseen: true }, () => show(spec(), LONG, 500))
      let up = 0
      const each = () => {
        if (p.auto.phase === 'held') up++
      }
      await pass(60000, p, each)
      const before = up
      look(true)
      await pass(1000, p, each)
      const finds = await watch(p)
      if (before || (allowed ? up || finds !== 'plays' : finds !== 'held')) wrong.push(`${kind}, ${allowed ? 'allowed' : 'not'}: held for ${before} frames unseen and ${up} in all, then ${finds}`)
    }
    check('a page opened in a tab behind, where nothing is fetched until it is looked at, is not judged before that', !wrong.length, wrong.join('; '))
    const q = arrive('YouTube', { hidden: true, unseen: true, gone: true }, () => show(specs.YouTube(), LONG, 500))
    await pass(30000, q)
    const no = `${q.auto.phase} ${q.auto.why}`
    world.gone = false
    look(true)
    await pass(4000, q)
    const then = await watch(q)
    check('but where YouTube says no, that is taken there too, and it is asked again once the page is looked at', no === 'held failed' && then === 'plays', `${no}, looked at ${then}`)
    wrong.length = 0
    // Chromium fetches nothing for a new frame either, as each of YouTube's players is, while it is behind; and after some
    // minutes there it lets a page that is silent look no more than once a minute. Nor need it have been heard before: it
    // may have been opened in a tab behind, and only glanced at.
    for (const [kind, spec] of Object.entries(specs) as [Kind, () => SoundtrackSpec][]) for (const ways of [{ gone: true }, { late: Infinity }, { unseen: true }]) for (const every of [500, 60000]) for (const heard of [true, false]) {
      // A loop needs nobody to look at it.
      if (kind === 'a loop' && !heard) continue
      const p = arrive(kind, heard ? {} : { hidden: true, unseen: true }, () => show(spec(), LONG, every))
      await pass(3000, p)
      if (!heard) {
        look(true)
        await pass(150, p)
      }
      const first = p.auto.phase
      look(false)
      Object.assign(world, ways)
      p.next!(spec())
      await pass(every > 500 ? 130000 : 30000, p)
      const unseen = `${p.auto.phase} ${p.auto.why}`
      Object.assign(world, FINE, { hidden: true })
      look(true)
      let up = 0
      await pass(4000, p, () => {
        if (p.auto.phase === 'held') up++
      })
      const then = await watch(p)
      // A loop is fetched another way, and plays on in the background.
      const should = 'gone' in ways || ('late' in ways && kind === 'YouTube') ? 'held failed' : 'unseen' in ways && kind === 'a loop' ? 'playing null' : 'held dry'
      if (first !== (heard ? 'playing' : 'asking') || unseen !== should || up || then !== 'plays') wrong.push(`${kind} ${Object.keys(ways)[0]}, ${heard ? '' : 'un'}heard, looked at every ${every / 1000} s: ${first}, next ${unseen}, back ${up} frames held, then ${then}`)
    }
    check('once somebody has looked, what cannot be had is known for that with nobody looking, so that Theater goes on; and is tried again when somebody is', !wrong.length, wrong.join('; '))
  }
  {
    // YouTube has nothing to show of it for longer than is waited. Then it comes after all.
    const p = arrive('YouTube', { buffers: 14000 })
    let up = Infinity
    const from = now
    await pass(13000, p, () => {
      if (p.auto.phase === 'held') up = Math.min(up, now - from)
    })
    const why = p.auto.why
    await pass(4000, p)
    check('a video that is slow to start is not taken for refused, and one that comes late takes the picture with it', up > DRY && up < DRY + 1500 && why === 'dry' && (await watch(p)) === 'plays', `held after ${(up / 1000).toFixed(1)} s for ${why}, then ${p.auto.phase}`)
  }
  {
    // Two videos, and the second is not to be had here.
    const two = () => show({ youtube: [{ id: 'one' }, { id: 'two', at: 20 }] })
    const p = arrive('YouTube', { banned: 'two' }, two)
    await pass(4000, p)
    const first = await watch(p)
    p.seek!(17)
    await pass(6000, p)
    const there = await watch(p)
    const at = p.at()
    press(p)
    await pass(6000, p)
    const on = await watch(p)
    // And back to where there is music.
    const q = arrive('YouTube', { banned: 'one' }, two)
    await pass(4000, q)
    const start = await watch(q)
    q.seek!(30)
    await pass(2000, q)
    const further = await watch(q)
    // The second comes in under the last of the first, and never starts.
    const r = arrive('YouTube', { stuck: 'two' }, () => show({ youtube: [{ id: 'one', until: 40, fadeOut: 4 }, { id: 'two', at: 20 }] }))
    await pass(4000, r)
    r.seek!(17)
    await pass(3000, r)
    const last = sounds()
    await pass(2500, r)
    const [alone, stood] = [sounds(), r.at()]
    await pass(DRY, r)
    check('where the next of them does not start the last does not sound on under a picture that stands', last && !alone && Math.abs(stood - 20) < 0.5 && r.auto.why === 'dry' && !sounds(), `heard before ${last}, and then ${alone} at ${stood.toFixed(2)}; ${r.auto.phase} ${r.auto.why}`)
    check('a show of two videos goes by the one that plays, and stops for the other only where that comes in', first === 'plays' && there === 'held' && Math.abs(at - 20) < 0.5 && on === 'goes on without' && start === 'held' && further === 'plays', `${first}, ${there} at ${at.toFixed(2)}, pressed ${on}; the first of them ${start}, and further on ${further}`)
  }
  {
    const wrong: string[] = []
    for (const kind of KINDS.filter((k) => k !== 'live music')) for (const wait of [300, 1500]) {
      const p = arrive(kind)
      await pass(3000, p)
      byHand(() => p.pause(true))
      await pass(wait, p)
      headset()
      await pass(4000, p)
      const goes = await watch(p)
      if (goes !== 'plays') wrong.push(`${kind}, ${wait / 1000} s after: ${goes}`)
    }
    check('started again from elsewhere, as with a headset\u2019s button or on YouTube\u2019s own player, it takes the picture out of a pause too', !wrong.length, wrong.join('; '))
    const p = arrive('a loop')
    await pass(5000, p)
    headset()
    await pass(300, p)
    const twice = elements.some((a) => a.sounds)
    const q = arrive('YouTube')
    await pass(3000, q)
    q.speed!(4)
    await pass(2000, q)
    headset()
    await pass(2000, q)
    const from = q.at()
    const apart = sounds()
    await pass(1000, q)
    const went = q.at() - from
    q.speed!(1)
    await pass(3000, q)
    const then = await watch(q)
    // And a speed at which YouTube is not wanted, asked for before its players have come: then nobody waits for them.
    const r = arrive('YouTube', { late: 4000 })
    await pass(1000, r)
    r.speed!(4)
    await pass(1000, r)
    check('nor is a player waited for that nobody wants any more', r.at() > 3 && !sounds(), `${r.at().toFixed(1)} s in the first second of 4x`)
    check('nor does that have it heard twice, or at a speed that the picture is not going at', !twice && !apart && went > 3.5 && then === 'plays', `a loop twice ${twice}; YouTube at 4x heard ${apart}, the picture ${went.toFixed(1)} s in one; at 1x again ${then}`)
  }
  {
    // Keys that are no press to the browser, as the arrows are none to Firefox, and Home: nothing is asked for them.
    const p = arrive('a file', { allowed: false })
    await pass(500, p)
    for (let n = 0; n < 5; n++) {
      p.seek!(n)
      await pass(300, p)
    }
    check('putting a held show somewhere else is no press, and loses nothing', p.auto.phase === 'held' && !p.auto.lost, `${p.auto.phase}, lost ${p.auto.lost}`)
  }
  {
    const p = arrive('a file')
    await pass(3000, p)
    p.seek!(200)
    await pass(1000, p)
    const on = p.at()
    // Past the end of the recording, in a show that is longer. It has run out there, and been left.
    const q = arrive('a file')
    await pass(1000, q)
    q.seek!(LONG - 1)
    await pass(3000, q)
    q.seek!(10)
    await pass(1500, q)
    check('it goes with a seek, and comes back from past its end', Math.abs(on - 201) < 0.3 && (await watch(q)) === 'plays', `${on.toFixed(2)}, ${q.auto.phase}`)
  }
  {
    const p = arrive('a file', {}, () => show({ src: src() }, LONG + 20))
    await pass(1000, p)
    p.seek!(LONG - 3)
    await pass(5000, p)
    const from = p.at()
    await pass(3000, p)
    check('a show that is longer than its music goes on to its end by itself', p.at() - from > 2.5 && p.auto.phase === 'playing', `${from.toFixed(2)} to ${p.at().toFixed(2)}, ${p.auto.phase}`)
    // From there back to its start, with the sound turned off. The recording has run out, and nobody would hear it.
    p.mute!()
    p.seek!(0)
    await pass(500, p)
    check('music that is turned off holds nothing up', p.at() > 0.4, `${p.at().toFixed(2)} s, half a second after`)
  }
}

/* ------------------------------------------------------------------ whatever comes */

const RUNS = 400
/**
 * A minute on a page where any of it may happen at any time. What must be true all along: the picture does not go on
 * alone for longer than it takes to notice; nobody is left in silence with nothing to press for longer than the page
 * waits for anything; and there is no button over music that plays. And whatever has happened, once the browser is well
 * again there is a press that starts it.
 */
async function whateverComes(): Promise<void> {
  const alone: string[] = []
  const stuck: string[] = []
  const buttons: string[] = []
  const dead: string[] = []
  for (let n = 0; n < RUNS; n++) {
    const rng = makeRng(`autoplay ${n}`)
    const kind = KINDS[n % KINDS.length]
    const ways = (): Partial<World> => ({
      allowed: rng.bool(), lazy: rng.bool(0.4), late: rng.pick([60, 60, 400, 3000, 8000, Infinity]), gone: rng.bool(0.1), junk: rng.bool(0.1), cuts: rng.pick([0, 0, 0, 1, 2, 99]),
      plays: rng.pick(['well', 'well', 'well', 'never answers', 'stands still']), deaf: rng.bool(0.2), buffers: rng.pick([200, 200, 900, 4000, 14000]), banned: rng.pick(['', '', '', 'one', 'two']),
    })
    // Now and then a show of two videos, and as often as not one of Theater's.
    const p = kind === 'YouTube' && rng.bool() ? arrive(kind, ways(), () => show({ youtube: [{ id: 'one' }, { id: 'two', at: 50 }] }, LONG, rng.pick([0, 500]))) : arrive(kind, ways())
    const told: string[] = [`${kind} ${n + 1}:`]
    let paused = false
    let [lone, lull, over] = [0, 0, 0]
    let was = p.at()
    const each = () => {
      const at = p.at()
      const heard = sounds()
      const free = paused || p.auto.lost || p.over() || world.hidden
      lone = heard || free || at === was ? 0 : lone + FRAME
      lull = heard || free || p.auto.phase === 'held' ? 0 : lull + FRAME
      over = heard && p.auto.phase === 'held' && !world.hidden ? over + FRAME : 0
      was = at
      // YouTube is waited for longer: for its players, and for an advert.
      const most = kind === 'YouTube' ? 90000 : 2 * DRY + 2 * STILL
      if (lone > 700) alone.push(told.join(' '))
      if (lull > most) stuck.push(told.join(' '))
      if (over > 300) buttons.push(told.join(' '))
    }
    for (let m = 0; m < 12; m++) {
      await pass(rng.range(0, 8000), p, each)
      const what = rng.pick(['press', 'press', 'again', 'taken', 'leave or return', 'leave or return', 'world', 'seek', 'pause'] as const)
      told.push(what)
      if (what === 'press' && !world.hidden) {
        press(p)
        if (paused) byHand(() => p.pause((paused = false)))
      } else if (what === 'again' && !world.hidden && p.auto.lost) byHand(() => p.again())
      else if (what === 'taken') takeAway()
      else if (what === 'leave or return') look(world.hidden)
      else if (what === 'world') Object.assign(world, ways())
      else if (what === 'seek') p.seek?.(rng.range(0, 100))
      else if (what === 'pause' && !world.hidden) byHand(() => p.pause((paused = !paused)))
      was = p.at()
    }
    Object.assign(world, FINE)
    look(true)
    await pass(1000, p)
    if (paused) p.pause(false)
    // On a line that was dead the first is felt and waited on; then there is the button, and that sends for it again.
    let found = await watch(p)
    for (let m = 0; m < 3 && found !== 'plays'; m++) {
      if (p.auto.lost) byHand(() => p.again())
      else press(p)
      await pass(7000, p)
      found = await watch(p)
    }
    if (found !== 'plays') dead.push(`${told.join(' ')} → ${found} (${p.auto.phase} ${p.auto.why})`)
  }
  const first = (bad: string[]) => `${new Set(bad).size} not: ${[...new Set(bad)].slice(0, 3).join(' | ')}`
  check(`the picture never goes on in a silence that nobody asked for (${RUNS} minutes of anything)`, !alone.length, first(alone))
  check('nobody is left in one with nothing to press', !stuck.length, first(stuck))
  check('there is no button over music that plays', !buttons.length, first(buttons))
  check('and a press brings it back, whatever has happened', !dead.length, first(dead))
}

/* ------------------------------------------------------------------ and the pages use it */

function thePages(): void {
  const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')
  const player = read('apps/rube/src/shows/player.ts')
  const world = read('apps/rube/src/multiverse/main.ts')
  const sound = read('apps/rube/src/multiverse/sound.ts')
  check('Shows, and so Theater, start their music through it, and a show\'s clock waits for it',
    /const auto = new Autoplay\(\{/.test(player) && /waits: \(\) => auto\.waits/.test(player) && /onReturn\(\(\) => auto\.returned\(\)\)/.test(player) && /auto\.look\(\)/.test(player))
  check('so does the Multiverse, and its picture', /new Autoplay\(\{/.test(sound) && /onReturn\(\(\) => this\.auto\.returned\(\)\)/.test(sound) && /held \|\| bare \|\| !sound\.auto\.waits/.test(world))
  check('where it stands still for music that is slow to come it says so, in its opening too, and M or a press on that has it go on without',
    /\n  remind\(!go && over\.node\.hidden && sound\.auto\.quiet > LATE\)\n[\s\S]*?\n  if \(opening\) \{\n/.test(world) && /const own = key === 'm' \|\| [^\n]*\n\s*if \(!own\) return waits \|\| PASSING\.has\(key\) \? undefined : opening\.hurry\(\)/.test(world) &&
    /\n  m: hear,\n/.test(world) && /without\.addEventListener\('click', hear\)/.test(world) && !/\.opening [^{]*\.stage-note/.test(read('apps/rube/src/multiverse/style.css')))
  check('there is one button for it, the same on both', [player, world].every((s) => /createPlayOver\(\(\) => /.test(s) && /over\.follow\((sound\.)?auto/.test(s)))
  check('nobody takes a browser\'s word for it that music plays', [player, world, sound].every((s) => !/\.play\(\)\.then/.test(s) && !/NotAllowedError/.test(s)))
  const over = read('src/ui/play-over.ts')
  check('the button is a button, with a name', /createElement\('button'\)/.test(over) && /setAttribute\('aria-label', 'Play'\)/.test(over))
}

async function main(): Promise<void> {
  const began = process.hrtime.bigint()
  console.log('\nhow the music starts, one thing at a time')
  await oneAtATime()
  console.log('\nthe finer points')
  await finerPoints()
  console.log('\nwhatever comes')
  await whateverComes()
  console.log('\nthe pages')
  thePages()
  console.log(`\n${failures ? `${failures} failed` : 'all good'}, in ${(Number(process.hrtime.bigint() - began) / 1e9).toFixed(1)} s`)
  process.exit(failures ? 1 : 0)
}
void main()
