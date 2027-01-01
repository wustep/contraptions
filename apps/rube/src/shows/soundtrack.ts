import { elementOf, maySound, type Answer, type How, type Pulse } from '../../../../src/ui/autoplay'
import type { LiveEngine, SoundtrackSpec } from './registry'
import { createYouTubeSoundtrack, type YouTubeSoundtrack } from './youtube'

/**
 * The music. One audio element for the page's life, handed a new recording
 * when the version changes: a browser that wants a gesture before it will
 * play anything wants it once an element, not once a song. It is asked to
 * play at once, loaded or not. An iPhone fetches next to nothing until it
 * is asked, so a play that waited for the file first waited for good, and
 * the press it was asked in was spent. Whether it then plays is not taken
 * from its word for it but seen from its clock (`pulse`, and the model that
 * looks at it, `src/ui/autoplay.ts`).
 *
 * It is the show's clock while it plays (`clock.ts`), so what it is asked
 * most is where it is. A recording off 1× is time-stretched, not pitched
 * (`preservesPitch`), which is why this is an element and not a buffer
 * source: ½× and 2× still sound like the music.
 */

/**
 * Where an element is, in seconds of show, read once a frame. Some browsers
 * move `currentTime` in steps coarser than a frame; between two steps the
 * recording has still moved on at its rate, so the reading is carried
 * forward from the last step. Never by more than a tenth of a second, so a
 * recording that stalls holds the picture with it, and never backwards
 * while it plays.
 */
export function hearing(audio: HTMLAudioElement, offset: () => number): { position(): number; reset(): void } {
  let last = -1
  let lastAt = 0
  let floor = -Infinity
  return {
    position() {
      const ct = audio.currentTime
      const at = performance.now()
      if (ct !== last) {
        last = ct
        lastAt = at
      }
      const moving = !audio.paused && !audio.seeking && !audio.ended && audio.readyState >= 3
      const ahead = moving ? Math.min(0.1, ((at - lastAt) / 1000) * audio.playbackRate) : 0
      const t = ct + ahead - offset()
      floor = moving ? Math.max(floor, t) : t
      return floor
    },
    reset() {
      last = -1
      floor = -Infinity
    },
  }
}

export type SoundtrackState = 'none' | 'loading' | 'ready' | 'failed'

export interface Soundtrack {
  /** Take up a version's recording, or put the last one down. */
  load(spec: SoundtrackSpec | null): void
  state(): SoundtrackState
  /**
   * Where the recording is, in seconds of show, moving or standing still; null when it has no say, and the clock runs
   * on the wall: it is not asked for, or there is nothing of it here to hear.
   */
  position(): number | null
  /** Told where the show is, once a frame, whoever keeps its time: a soundtrack of several cues brings each in on it. */
  follow(t: number): void
  /** Ask it to play from `at`, in seconds of show; and what there is against that. */
  play(at: number, how?: How): Promise<Answer>
  /** How it is doing, as it is found. */
  pulse(): Pulse
  pause(): void
  seek(at: number): void
  setSpeed(speed: number): void
  setMuted(muted: boolean): void
  /** Hears when the state changes. */
  onChange(fn: () => void): void
  /**
   * Hears when somebody starts the music itself, and not the show: on YouTube's own player, with a headset's button,
   * from a phone's lock screen. Or pauses YouTube's. So that the show can go with it.
   */
  onPlayer(fn: (playing: boolean) => void): void
}

/** YouTube's player plays ¼× to 2×; it rounds anything faster down to 2×. */
const YOUTUBE_MAX_SPEED = 2

/** Where a show's music is coming from: the site's own file, or YouTube's player. */
export type MusicSource = 'file' | 'youtube'

export interface ShowSoundtrack extends Soundtrack {
  /** Which is playing the version that is up; null with no music. */
  source(): MusicSource | null
  /** YouTube would not play it here, and the file is playing it instead. */
  fellBack(): boolean
  /** YouTube's unsmoothed report of where it is, in seconds of show; null from a file. For the dev probes. */
  report(): number | null
}

/**
 * The music as the page has it: YouTube's player for a version that names
 * its upload (`SoundtrackSpec.youtube`), the file otherwise. `prefer: 'file'`
 * turns YouTube off (`?music=file`, to hear the two side by side). YouTube
 * that will not play here — blocked, refused, not embeddable — hands over to
 * the file when one is shipped, and says so. Copyrighted scores ship YouTube
 * only: without a local `src`, a failed embed leaves the show silent.
 */
export function createSoundtrack(host: HTMLElement, prefer: MusicSource = 'youtube'): ShowSoundtrack & { destroy(): void } {
  const file = withLive(createFileSoundtrack(), prefer)
  const music = combineSoundtracks(file, createYouTubeSoundtrack(host), prefer)
  // Put down for good, at the end of a visit: the file's element is in the document, and each visit makes its own.
  return Object.assign(music, {
    destroy() {
      music.load(null)
      file.destroy()
    },
  })
}

/** The file and YouTube, as one: which plays, and handing over between them. Apart from the players, so a check can hand it stand-ins. */
export function combineSoundtracks(file: Soundtrack, tube: YouTubeSoundtrack, prefer: MusicSource = 'youtube'): ShowSoundtrack {
  let spec: SoundtrackSpec | null = null
  let active: Soundtrack = file
  let fell = false
  let wanted = false
  /** A play is waiting on YouTube's answer, and takes the file's answer if YouTube fails it. */
  let asking = false
  let shown = 0
  let changed = () => {}
  file.onChange(() => changed())
  tube.onChange(() => {
    if (active === tube && tube.state() === 'failed' && spec?.src) {
      // YouTube will not have it. The file plays it instead.
      fell = true
      active = file
      tube.load(null)
      file.load(spec)
      // The show was already going: the file picks it up where it is. A play still waiting is answered by the file.
      if (wanted && !asking) void file.play(shown)
    }
    changed()
  })
  const other = (): Soundtrack => (active === file ? tube : file)
  let speed = 1
  /** YouTube for a version that names its upload, unless the speed is one its player cannot play and there is a file that can. */
  const wantsTube = (next: SoundtrackSpec | null) =>
    !!next?.youtube?.length && prefer === 'youtube' && (speed <= YOUTUBE_MAX_SPEED || !next.src)
  /**
   * Past YouTube's fastest with no file to take over, YouTube sits out: its player would round the speed down, and
   * the picture, which follows the music, with it, so 4x would play at 2x. Instead the music is silent and has no say
   * (`position` is null), and the show runs on the wall clock at the speed asked for; back at 2x or slower, YouTube
   * comes in again where the show is.
   */
  const sittingOut = () => active === tube && speed > YOUTUBE_MAX_SPEED && !spec?.src
  return {
    load(next) {
      spec = next
      fell = false
      wanted = false
      active = wantsTube(next) ? tube : file
      other().load(null)
      active.load(next)
    },
    state: () => active.state(),
    position: () => (sittingOut() ? null : active.position()),
    pulse: () => (sittingOut() ? { state: 'over', at: NaN } : active.pulse()),
    follow(t) {
      shown = t
      active.follow(t)
    },
    async play(at, how) {
      wanted = true
      shown = at
      if (sittingOut()) return null
      if (active !== tube) return active.play(at, how)
      asking = true
      const answer = await tube.play(at, how).finally(() => (asking = false))
      // YouTube failed it and handed over: the file's answer is the answer, refused or not.
      if (active === file && wanted) return file.play(shown)
      return answer
    },
    pause() {
      wanted = false
      active.pause()
    },
    seek: (at) => active.seek(at),
    setSpeed(next) {
      const wasOut = sittingOut()
      speed = next
      file.setSpeed(next)
      tube.setSpeed(next)
      // Into a speed YouTube cannot play, with no file: it falls silent; out of one again: it comes back in.
      if (!wasOut && sittingOut()) {
        const keep = wanted
        tube.pause()
        wanted = keep
      } else if (wasOut && !sittingOut() && wanted) {
        tube.seek(shown)
        // A speed is only changed by hand.
        void tube.play(shown, { press: true })
      }
      // Past YouTube's fastest its player would round down, and the picture, which follows the music, with it.
      // The file plays any speed: it takes over where the show is, and keeps the version from then on.
      if (active === tube && !wantsTube(spec) && spec) {
        active = file
        tube.load(null)
        file.load(spec)
        if (wanted && !asking) void file.play(shown)
        changed()
      }
    },
    setMuted(muted) {
      file.setMuted(muted)
      tube.setMuted(muted)
    },
    onChange(fn) {
      changed = fn
    },
    source: () => (!spec ? null : active === tube ? 'youtube' : 'file'),
    fellBack: () => fell,
    onPlayer(fn) {
      file.onPlayer(fn)
      // Sitting out, it is not to be started on its own player either: it would be heard at another speed than the show's.
      tube.onPlayer((playing) => (sittingOut() ? tube.pause() : fn(playing)))
    },
    report: () => (active === tube ? tube.report() : null),
  }
}

/**
 * A loop's music, played round without a seam. An element cannot: it stops at its end and is sent back, and the
 * gap is heard. So a looping recording is also decoded whole and played from a buffer that loops on the sample,
 * between `offset` and `offset + loop`. The element is kept for what the buffer cannot do: any speed but 1×, which it plays
 * time-stretched (a looped buffer would only play it an octave up), the seconds before the buffer is decoded, and an
 * audio context that will not wake. Wherever the element plays a loop it is sent back a period when it runs past the
 * end: the same music, so only a hitch is heard, off 1×.
 */
interface Looper {
  /** The decoded recording, once it is. */
  buffer: AudioBuffer | null
  /** Playing from the buffer: when (the context's clock) and from where (seconds of show). */
  started: { at: number; from: number } | null
  source: AudioBufferSourceNode | null
}

let context: AudioContext | null = null
const decoded = new Map<string, Promise<AudioBuffer>>()

/**
 * Recordings fetched whole, ahead of need. An element streaming a file reads it as it goes, and on a phone (where
 * Safari ignores `preload` until the first play) it can fall behind the playhead and hold the show mid-song. A file
 * already in memory never does. So a version's file is fetched whole when it is put up, and Theater's next one while
 * this one plays (`prefetchSoundtrack`); the element takes the whole file in place of the stream once it is here and
 * the element is standing still. A few are kept: the one up, the one next, the one before.
 */
const KEEP = 3
const fetched = new Map<string, { blob: Promise<Blob>; url: string | null }>()

function fetchWhole(src: string): Promise<Blob> {
  let got = fetched.get(src)
  if (got) {
    // Most recent last.
    fetched.delete(src)
    fetched.set(src, got)
    return got.blob
  }
  const entry: { blob: Promise<Blob>; url: string | null } = { blob: Promise.resolve(new Blob()), url: null }
  entry.blob = fetch(src)
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`${r.status} for ${src}`))))
    .then((blob) => {
      entry.url = URL.createObjectURL(blob)
      return blob
    })
  entry.blob.catch(() => fetched.delete(src))
  fetched.set(src, entry)
  for (const [key, old] of fetched) {
    if (fetched.size <= KEEP) break
    fetched.delete(key)
    // An element may still be reading it; a revoked URL it has already opened plays on.
    if (old.url) URL.revokeObjectURL(old.url)
  }
  return entry.blob
}

/** The whole file's own URL, if it has already come. */
const wholeUrl = (src: string): string | null => fetched.get(src)?.url ?? null

/** What came is not what it should be (a network that wants a login first answers with that), so it is not kept. */
function forget(src: string): void {
  const url = wholeUrl(src)
  fetched.delete(src)
  if (url) URL.revokeObjectURL(url)
}

/**
 * Fetch a version's recording ahead of its turn. Only one the file will play: YouTube's players cannot be loaded
 * before their show is up, and the file under a YouTube version is only its fallback.
 */
export function prefetchSoundtrack(spec: SoundtrackSpec | null | undefined, prefer: MusicSource = 'youtube'): void {
  const src = spec?.src
  if (!src || (spec.youtube?.length && prefer === 'youtube')) return
  fetchWhole(src).catch(() => {})
}

function audioContext(): AudioContext | null {
  if (context) return context
  const Ctor = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext
  if (!Ctor) return null
  context = new Ctor()
  return context
}

/**
 * How long the device takes to sound what the context has got to, in seconds. Headphones may be put on midway, so it is
 * asked on every frame. But never in Firefox on Linux: the page waits for the answer there, and as often as not it
 * waited for good, and the whole browser with it (Firefox 155, PulseAudio). The picture is then a few hundredths of a
 * second ahead of the music, which nobody sees.
 */
function latency(ctx: AudioContext): number {
  if (/X11.*Firefox/.test(navigator.userAgent)) return 0
  return ((ctx as AudioContext & { outputLatency?: number }).outputLatency ?? 0) + ctx.baseLatency
}

/** How long the audio context has to wake, in milliseconds: headphones may want a second. */
const WAKE = 2000
/** And where there is an element to play the music meanwhile. */
const WAKE_SOON = 250

/**
 * Wake the audio context, and say whether it runs. Called in a press it is asked inside it. It may never answer (only
 * its state tells), so it is given so long and no longer.
 */
async function wake(long = WAKE): Promise<boolean> {
  const ctx = audioContext()
  if (!ctx) return false
  if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, long))])
  // Read again: the wait may have changed it (TypeScript narrowed it above).
  return (ctx.state as AudioContextState) === 'running'
}

function decode(src: string): Promise<AudioBuffer> {
  let job = decoded.get(src)
  if (!job) {
    const ctx = audioContext()
    job = ctx
      ? fetchWhole(src).then((b) => b.arrayBuffer()).then((data) => ctx.decodeAudioData(data))
      : Promise.reject(new Error('no audio context'))
    decoded.set(src, job)
    job.catch(() => decoded.delete(src))
  }
  return job
}

/** The music as a file the site serves, in one audio element. */
function createFileSoundtrack(): Soundtrack & { destroy(): void } {
  const audio = new Audio()
  audio.preload = 'auto'
  audio.preservesPitch = true
  audio.setAttribute('playsinline', '')
  audio.hidden = true
  document.body.append(audio)
  const element = elementOf(audio)
  let spec: SoundtrackSpec | null = null
  let status: SoundtrackState = 'none'
  /** It is to be playing: from `play` until `pause`. */
  let wanted = false
  /** Where the show is, as last told. */
  let shown = 0
  let speed = 1
  let changed = () => {}
  let toldPlayer: (playing: boolean) => void = () => {}
  let muted = false
  const offset = () => spec?.offset ?? 0
  const ear = hearing(audio, offset)
  const looper: Looper = { buffer: null, started: null, source: null }
  let gain: GainNode | null = null
  /** The length of the loop, seconds of show, or 0 for a recording that plays once. */
  const period = () => spec?.loop ?? 0
  const round = (t: number) => {
    const P = period()
    if (!P) return t
    const u = t % P
    return u < 0 ? u + P : u
  }
  /**
   * Where the element has got to. In the recording's own lead-in the show is at its top, a loop's too: WebKit can forget
   * where it was put while it was loading, and begin with that.
   */
  const reached = () => round(Math.max(0, ear.position()))
  /** Whether the buffer can play the loop now: decoded, and at 1×. */
  const buffered = () => !!period() && !!looper.buffer && speed === 1
  /** The recording has run out, and the show goes on without it. */
  const over = () => !period() && (audio.ended || offset() + shown >= audio.duration - 0.05)

  function stopBuffer(): void {
    const src = looper.source
    looper.source = null
    looper.started = null
    if (!src) return
    src.onended = null
    try {
      src.stop()
    } catch {
      // Never started.
    }
    src.disconnect()
  }

  /** Play the loop from the buffer from `at` (seconds of show), in a context that has been woken. */
  function startBuffer(at: number): void {
    const ctx = audioContext()!
    stopBuffer()
    if (!gain) {
      gain = ctx.createGain()
      gain.connect(ctx.destination)
    }
    gain.gain.value = muted ? 0 : 1
    const src = ctx.createBufferSource()
    src.buffer = looper.buffer
    src.loop = true
    src.loopStart = offset()
    src.loopEnd = offset() + period()
    src.connect(gain)
    const from = round(at)
    const when = ctx.currentTime + 0.02
    src.start(when, offset() + from)
    looper.source = src
    looper.started = { at: when, from }
  }

  /** Where the buffer is, seconds of show. */
  function bufferPosition(): number {
    const ctx = context!
    const { at, from } = looper.started!
    return round(from + Math.max(0, ctx.currentTime - at - latency(ctx)))
  }

  /** A loop that the element is playing goes over to its buffer where the element has got to, if the context will wake. */
  async function handOver(): Promise<void> {
    const mine = asked
    if (!wanted || !buffered() || looper.started || audio.paused || !(await wake()) || mine !== asked || !buffered()) return
    startBuffer(element.pulse().state === 'going' ? reached() : shown)
    audio.pause()
  }

  /** An element playing a loop, sent back a period when it runs past its end. */
  function keepRound(): void {
    const P = period()
    if (!P || audio.paused) return
    if (audio.currentTime >= offset() + P) {
      audio.currentTime -= P
      ear.reset()
    }
  }

  /** Put the element where the show is. While it knows nothing of the recording yet, this is where it will begin. */
  const place = () => {
    const want = offset() + Math.max(0, round(shown))
    if (Math.abs(audio.currentTime - want) <= 0.03) return
    audio.currentTime = want
    ear.reset()
  }

  /** Counts plays and pauses, so a play that waited for the context to wake knows a pause came in meanwhile. */
  let asked = 0
  const set = (next: SoundtrackState) => {
    if (next === status) return
    status = next
    changed()
  }
  audio.addEventListener('loadedmetadata', () => { if (wanted) place() })
  audio.addEventListener('canplay', () => { if (spec) set('ready') })
  audio.addEventListener('play', () => {
    // Not by us, where the buffer is playing in its place: that would be both at once.
    if (looper.started) audio.pause()
    else if (!wanted && !audio.paused) toldPlayer(true)
  })
  audio.addEventListener('error', () => { if (spec) set('failed') })

  /** The recording, into the element: the whole of it if that has come, or else the stream, while the whole is fetched. */
  function take(): void {
    const mine = spec!
    const src = mine.src!
    const whole = wholeUrl(src)
    status = 'loading'
    audio.src = whole ?? src
    // A new source puts the rate back to the default.
    audio.playbackRate = speed
    audio.load()
    changed()
    if (whole) return
    fetchWhole(src).then(
      () => {
        if (spec === mine) takeWhole()
      },
      () => {},
    )
  }

  /**
   * Hand the element the whole file in place of the stream, once it has come, and only while nothing is playing: a play
   * is where the stream is, and a change of source under it would be heard. Tried when the file comes and at every
   * pause. The next play puts it where the show is.
   */
  function takeWhole(): void {
    const url = spec?.src ? wholeUrl(spec.src) : null
    if (!url || audio.src === url || !audio.paused || looper.started || status === 'failed') return
    take()
  }

  return {
    load(next) {
      asked++
      wanted = false
      shown = 0
      audio.pause()
      stopBuffer()
      looper.buffer = null
      spec = next
      ear.reset()
      if (!next?.src) {
        // Nothing; or YouTube's alone, with no local file to fall back on.
        audio.removeAttribute('src')
        set(next ? 'failed' : 'none')
        return
      }
      if (next.loop) {
        decode(next.src).then(
          (buffer) => {
            if (spec !== next) return
            looper.buffer = buffer
            if (status === 'loading') set('ready')
            void handOver()
          },
          () => {},
        )
      }
      take()
    },
    state: () => status,
    position() {
      if (!wanted || !spec?.src || over()) return null
      if (looper.started) return bufferPosition()
      // Nobody hears it, so where it has stopped is nothing to wait at.
      if (muted && audio.paused) return null
      if (audio.error || !audio.readyState) return shown
      keepRound()
      return reached()
    },
    pulse() {
      if (!spec?.src || (audio.error && !buffered())) return { state: 'failed', at: NaN }
      if (!wanted) return { state: 'stopped', at: NaN }
      if (over()) return { state: 'over', at: NaN }
      if (looper.started) return { state: context!.state === 'running' ? 'going' : 'stopped', at: context!.currentTime }
      return element.pulse()
    },
    async play(at, { fresh } = {}) {
      if (!spec?.src) return 'failed'
      const ask = ++asked
      wanted = true
      shown = at
      if (fresh) {
        if (audio.error) forget(spec.src)
        take()
      }
      if (over()) return null
      // A loop, from its buffer. The context is woken in the press whether or not that is decoded yet: it will be.
      if (period() && !fresh) {
        const awake = wake(WAKE_SOON)
        if (buffered()) {
          const runs = await awake
          if (ask !== asked) return null
          if (runs) {
            startBuffer(shown)
            audio.pause()
            return null
          }
        }
      }
      stopBuffer()
      audio.playbackRate = speed
      ear.reset()
      // Play first, then put it where the show is: a seek takes a loaded element back to knowing only how long it is,
      // and Chromium refuses a play of that.
      const answer = element.play()
      place()
      // A loop that had to start here, its context slow to wake: over to the buffer when that has.
      if (period() && !fresh) void handOver()
      const said = await answer
      // Stopped by us since, or by the buffer that has taken over from it, which is nothing against it.
      return ask !== asked || looper.started ? null : said
    },
    follow(t) {
      shown = t
    },
    pause() {
      asked++
      wanted = false
      stopBuffer()
      audio.pause()
      takeWhole()
    },
    seek(at) {
      shown = at
      if (!spec?.src) return
      if (looper.started) startBuffer(at)
      else place()
    },
    setSpeed(next) {
      speed = next
      audio.playbackRate = next
      if (!period() || !wanted) return
      // A loop changes engine with the speed: the buffer at 1×, the element (time-stretched) at any other.
      if (looper.started && next !== 1) {
        shown = bufferPosition()
        stopBuffer()
        void element.play()
        place()
      } else void handOver()
    },
    setMuted(next) {
      muted = next
      audio.muted = next
      if (gain) gain.gain.value = next ? 0 : 1
    },
    onChange(fn) {
      changed = fn
    },
    onPlayer(fn) {
      toldPlayer = fn
    },
    destroy() {
      stopBuffer()
      gain?.disconnect()
      gain = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audio.remove()
    },
  }
}

/** How far ahead of the context's clock a live start is put: time for the message to reach the audio thread. */
const LIVE_LEAD = 0.03

/**
 * Music synthesized as the show plays (`SoundtrackSpec.live`), in front of the file. A version with live music plays
 * it in the page's audio context, and the show's time is the context's clock: where the synthesis was started from,
 * and how long it has run since at its speed, less what the device takes to sound it. Any other version plays its
 * file; so does a live one that cannot run here (no AudioWorklet) or that is asked for as a file (`?music=file`), its
 * music rendered to one first.
 *
 * The context is made on the first play: in the press that asked for it, or, with none behind it, once the browser has
 * said that a page may sound by itself (`maySound`). One made before that would only stand there suspended, and nothing
 * but its state would say so.
 */
function withLive(file: Soundtrack & { destroy(): void }, prefer: MusicSource): Soundtrack & { destroy(): void } {
  let spec: SoundtrackSpec | null = null
  /** Live (this version's music is made here), file (it plays from the element), or pending (rendering its file). */
  let mode: 'live' | 'file' | 'pending' = 'file'
  let status: SoundtrackState = 'none'
  let engine: LiveEngine | null = null
  let starting: Promise<LiveEngine | null> | null = null
  let out: GainNode | null = null
  /** Playing live: from where (seconds of show), from when (the context's clock). */
  let started: { at: number; from: number } | null = null
  /** A play waiting on the engine: the picture is held where it asked to start. */
  let holding: number | null = null
  let speed = 1
  let muted = false
  let generation = 0
  let asked = 0
  /** Plays asked for while the file is rendering. */
  let waiting: (() => void)[] = []
  let changed = () => {}
  file.onChange(() => {
    if (mode === 'file') changed()
  })
  const flush = () => {
    const now = waiting
    waiting = []
    for (const fn of now) fn()
  }

  const drop = () => {
    started = null
    holding = null
    engine?.dispose()
    engine = null
    starting = null
    out?.disconnect()
    out = null
  }

  /** The live music as a file instead: rendered, then played as a recording. */
  const viaFile = (next: SoundtrackSpec, mine: number) => {
    drop()
    mode = 'pending'
    status = 'loading'
    changed()
    next.live!.render().then(
      (src) => {
        if (mine !== generation) return
        mode = 'file'
        file.load({ ...next, src, live: undefined })
        flush()
        changed()
      },
      (err) => {
        if (mine !== generation) return
        console.error(err)
        mode = 'live'
        status = 'failed'
        flush()
        changed()
      },
    )
  }

  /** The engine, in the context, through its own gain for muting; started once a version. */
  const engineIn = (ctx: AudioContext, mine: number): Promise<LiveEngine | null> => {
    starting ??= spec!.live!.start(ctx).then(
      (e) => {
        if (mine !== generation) {
          e.dispose()
          return null
        }
        engine = e
        out = ctx.createGain()
        out.gain.value = muted ? 0 : 1
        e.output.connect(out).connect(ctx.destination)
        return e
      },
      (err) => {
        if (mine === generation) {
          console.warn('Live music could not start here; playing it from a file.', err)
          viaFile(spec!, mine)
        }
        return null
      },
    )
    return starting
  }

  const begin = (ctx: AudioContext, from: number, fresh: boolean) => {
    const when = ctx.currentTime + LIVE_LEAD
    engine!.play(from, when, speed, fresh)
    started = { at: when, from }
    holding = null
  }

  return {
    load(next) {
      generation++
      asked++
      drop()
      flush()
      spec = next
      if (!next?.live) {
        mode = 'file'
        file.load(next)
        changed()
        return
      }
      file.load(null)
      if (prefer === 'file') {
        viaFile(next, generation)
        return
      }
      mode = 'live'
      status = 'ready'
      changed()
    },
    state: () => (mode === 'file' ? file.state() : status),
    position() {
      if (mode === 'file') return file.position()
      if (holding !== null) return holding
      const ctx = context
      if (!started || !ctx) return null
      return started.from + Math.max(0, ctx.currentTime - started.at - latency(ctx)) * speed
    },
    pulse() {
      if (mode === 'file') return file.pulse()
      if (status === 'failed') return { state: 'failed', at: NaN }
      // Its file is being made here, which takes as long as it takes.
      if (mode === 'pending') return { state: 'waiting', at: NaN, got: performance.now() }
      if (holding !== null) return { state: 'waiting', at: NaN }
      return { state: started && context?.state === 'running' ? 'going' : 'stopped', at: context?.currentTime ?? NaN }
    },
    follow(t) {
      if (mode === 'file') file.follow(t)
    },
    async play(at, how = {}) {
      const ask = ++asked
      const mine = generation
      const overtaken = () => mine !== generation || ask !== asked
      if (mode === 'pending') {
        await new Promise<void>((resolve) => waiting.push(resolve))
        if (overtaken()) return null
      }
      if (mode === 'file') return file.play(at, how)
      if (status === 'failed' || !spec?.live) return 'failed'
      if (!how.press && context?.state !== 'running' && !(await maySound())) return 'refused'
      if (overtaken()) return null
      const ctx = audioContext()
      // There is none, or it came to nothing here before (it says that it runs, and its clock stands).
      if (!ctx || how.fresh) {
        viaFile(spec, mine)
        return this.play(at)
      }
      // Woken in the press itself, before anything else is waited for: a browser that wants one counts no other.
      const awake = wake()
      holding = at
      const e = engine ?? (await engineIn(ctx, mine))
      if (overtaken()) return null
      if (!e) {
        holding = null
        // It fell back to the file, which plays it once rendered.
        return (mode as string) === 'file' || (mode as string) === 'pending' ? this.play(at) : 'failed'
      }
      const runs = await awake
      if (overtaken()) return null
      if (!runs) {
        holding = null
        if (!how.press) return 'refused'
        // There was a press behind it, and it will not run even so: the same music as a file, then.
        viaFile(spec, mine)
        return this.play(at)
      }
      begin(ctx, holding ?? at, true)
      return null
    },
    pause() {
      asked++
      holding = null
      if (mode === 'file') {
        file.pause()
        return
      }
      if (started) engine?.stop()
      started = null
    },
    seek(at) {
      if (mode === 'file') {
        file.seek(at)
        return
      }
      if (holding !== null) holding = at
      if (started && context && engine) begin(context, at, true)
    },
    setSpeed(next) {
      file.setSpeed(next)
      if (mode === 'live' && started && context && engine) {
        // The show's time at the moment the new speed takes over, by the old one: the clock goes on without a step.
        const when = context.currentTime + LIVE_LEAD
        const from = started.from + Math.max(0, when - started.at) * speed
        speed = next
        engine.play(from, when, next, false)
        started = { at: when, from }
        return
      }
      speed = next
    },
    setMuted(next) {
      muted = next
      file.setMuted(next)
      if (out && context) out.gain.setTargetAtTime(next ? 0 : 1, context.currentTime, 0.015)
    },
    onChange(fn) {
      changed = fn
    },
    onPlayer: (fn) => file.onPlayer(fn),
    destroy() {
      generation++
      drop()
      file.destroy()
    },
  }
}
