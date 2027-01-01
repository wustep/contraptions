import { maySound, type Answer } from '../../../../src/ui/autoplay'
import type { SoundtrackSpec, YouTubeCue } from './registry'
import type { Soundtrack, SoundtrackState } from './soundtrack'

/**
 * The music, played by YouTube. A show's recording can be the label's own
 * upload, embedded, instead of a file the site serves: YouTube plays it,
 * and the page only listens to where it has got to.
 *
 * A soundtrack here is one or more cues (`YouTubeCue`), each a stretch of
 * one video laid on the show's timeline: Voyage is Cornfield Chase whole
 * and then No Time for Caution from bar 26; Come Recover stops at 5:32 on a
 * fade. Each cue has its own player. The cue that has come in most recently
 * is the one the clock listens to, and the next one is started a little
 * early and silently when it can be, so it is already running when it is
 * brought up and the handover costs the picture nothing.
 *
 * The players are shown, never hidden: YouTube's terms want an embedded
 * player seen, at least 200 px each way, so the panel carries it. The one
 * being heard is the one on top.
 *
 * YouTube tells the page where a video is only a few times a second, and
 * late. So the clock is not the last report but a running estimate, carried
 * forward at the playback rate and eased onto each report as it comes in
 * (`listener`). It never runs backwards while the music plays: a report
 * that is behind holds the picture until the music catches up, as a
 * stalled file does.
 *
 * Whether the browser lets it sound is not left to the players either: they
 * take seconds to come, and then may only sit there. A play with no press
 * behind it asks the browser first (`maySound`), so a show that needs one
 * says so at once, while its players load. What they do after that is seen
 * from their state and their clock (`pulse`).
 *
 * A video may be taken down, or kept from some country. Where a show has two,
 * the other plays on without it, and the show stops for it only on getting
 * there (`lose`).
 */

/** How long before its entry a cue is started, silently, where its video has that much before it. */
export const PREROLL = 8
/**
 * How long before its entry a cue is warmed: played a moment, silently, then parked where it will start, so its
 * video is already buffered when it comes in. A cue from its video's first second has no room to run early (`PREROLL`),
 * and would otherwise start cold, holding the picture while it loads. Only while the show plays: the viewer has
 * pressed play by then, so the silent start needs no gesture of its own.
 */
export const WARM = 45
/** How long a warming cue plays before it is parked: enough for YouTube to have fetched well past its start. */
const WARM_FOR = 1500
/** How far a cue running early may be off the show's time before it is put back on it. */
const TRUE = 0.02
/**
 * How long a player that was asked to play may be left paused before it counts as refused, where neither the browser
 * (`maySound`) nor YouTube (`onAutoplayBlocked`) has said that it is. One that has not started yet, or is buffering, is
 * on its way: a slow line is no refusal.
 */
const PATIENCE = 2500
/**
 * How long the players may take to be ready before they count as failed. A blocker that lets the API script through
 * but stops the embed (or a request that hangs) sends no error at all: without a limit the shimmer stood for good, a
 * press of play waited on it for ever, and the site's own file, where there is one, never took over.
 */
const READY_WITHIN = 15000
/** How long after our own word to a player its news is taken as the answer to it, not as somebody else's doing. */
const ECHO = 800
/** How long a player that says it is playing may report the same time before it is taken to be waiting for something. */
const REPORTS = 1000
/** And how long that may be an advert, which plays with the music's own time standing still. */
const ADVERT = 60000
/** How long the show may stand at a cue that has not started before the one before it, still fading out, stops too. */
const ALONE = 600

/* ------------------------------------------------------------------ the IFrame API */

interface YTPlayer {
  playVideo(): void
  pauseVideo(): void
  seekTo(seconds: number, allowSeekAhead: boolean): void
  cueVideoById(o: { videoId: string; startSeconds?: number }): void
  getCurrentTime(): number
  getDuration(): number
  getPlayerState(): number
  getVideoLoadedFraction?(): number
  getPlaybackRate(): number
  setPlaybackRate(rate: number): void
  setVolume(volume: number): void
  mute(): void
  unMute(): void
  destroy(): void
  getIframe(): HTMLIFrameElement
}

interface YTNamespace {
  Player: new (
    el: HTMLElement,
    o: {
      host?: string
      width?: string | number
      height?: string | number
      videoId: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: () => void
        onStateChange?: (e: { data: number }) => void
        onError?: (e: { data: number }) => void
        /** The browser would not let it play by itself. Sent since November 2023; before that there was only silence. */
        onAutoplayBlocked?: () => void
      }
    },
  ) => YTPlayer
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

/** The player's states, as `onStateChange` numbers them. */
const UNSTARTED = -1
const ENDED = 0
const PLAYING = 1
const PAUSED = 2
const BUFFERING = 3

let api: Promise<YTNamespace> | null = null

/** YouTube's player script, loaded once for the page's life, the first time a show wants it. */
function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  api ??= new Promise<YTNamespace>((resolve, reject) => {
    const before = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      before?.()
      resolve(window.YT!)
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      // A blocker, or no network: the next show may ask again.
      api = null
      script.remove()
      reject(new Error('YouTube would not load'))
    }
    document.head.append(script)
  })
  return api
}

/* ------------------------------------------------------------------ the listener */

/**
 * Where a video is, as a steady clock, from YouTube's reports of it. Each
 * report is carried forward from when it arrived, never by more than a
 * third of a second (so a stall, or an advert, holds the clock with it),
 * and the estimate is eased towards that a little each frame, or put there
 * outright when it is more than a quarter of a second out.
 */
export function listener(): { hear(report: number, moving: boolean, rate: number, now: number): number; reset(): void } {
  let est = 0
  let estAt = 0
  let last = NaN
  let lastAt = 0
  let fresh = true
  return {
    hear(report, moving, rate, now) {
      if (report !== last) {
        last = report
        lastAt = now
      }
      if (!moving || fresh) {
        fresh = !moving
        est = report
        estAt = now
        return est
      }
      const target = report + Math.min(0.33, (now - lastAt) / 1000) * rate
      const run = est + ((now - estAt) / 1000) * rate
      const err = target - run
      // Far out (a seek, a skip): believe the report. Close: ease onto it, never backwards.
      const next = Math.abs(err) > 0.25 ? target : Math.max(est, run + err * 0.12)
      est = next
      estAt = now
      return est
    },
    reset() {
      fresh = true
      last = NaN
    },
  }
}

/* ------------------------------------------------------------------ the soundtrack */

interface Deck {
  cue: Required<Omit<YouTubeCue, 'until'>> & { until: number }
  player: YTPlayer | null
  box: HTMLElement
  ready: boolean
  /** It is not to be had: YouTube will not play it here, or its player never came. */
  gone: boolean
  state: number
  /** Asked to run: by the show's play, or early and silent for its entry. */
  running: boolean
  /** Running before its entry, to be heard from its entry on. */
  early: boolean
  volume: number
  /** When we last told it to play or stop. */
  toldAt: number
  /** How far ahead of where it should be it is sent when it is put on time, learnt from how late it comes out of a seek. */
  lead: number
  /** When it last began to move, so it is judged only once it is running steadily. */
  movingAt: number
  /** The time it last reported, and since when. */
  says: number
  saysSince: number
  /** It has run out, and been started again from the top (`ranOut`). */
  done: boolean
  /** Warming ahead of its entry (`WARM`): 'on' while it plays silently, 'done' once parked, buffered. */
  warm: 'no' | 'on' | 'done'
  /** Played once inside a viewer's press (`begin`), so WebKit lets it sound later. */
  blessed: boolean
  ear: ReturnType<typeof listener>
}

/** A cue with its gaps filled: in at 0, from the video's start, to the video's end, no fades. */
function settle(c: YouTubeCue): Deck['cue'] {
  return { id: c.id, at: c.at ?? 0, from: c.from ?? 0, until: c.until ?? Infinity, fadeIn: c.fadeIn ?? 0, fadeOut: c.fadeOut ?? 0 }
}

export interface YouTubeSoundtrack extends Soundtrack {
  /** YouTube's own last word on where the music is, in seconds of show, unsmoothed: for the dev probes. */
  report(): number | null
}

/**
 * Whether a cue has run out and been started again from the top by YouTube: a video that runs out just short of the
 * cue's end can be, and its time then jumps back to the beginning while the show stands a moment before `end`, which
 * is never then reached, so nothing would stop it: the picture would hold (a reported time is never behind what was
 * shown) and the music be heard again from the start. Near the end (`shown` within a second of `end`), a time gone
 * back more than two seconds behind what was shown can only be that; a viewer's seek moves `shown` with it, and a
 * late start lags by tenths. All in seconds of show.
 */
export function ranOut(shown: number, end: number, raw: number): boolean {
  return shown >= end - 1 && raw < shown - 2
}

/** YouTube's players for a show's soundtrack, drawn into `host`, which the page puts where it can be seen. */
export function createYouTubeSoundtrack(host: HTMLElement): YouTubeSoundtrack {
  let decks: Deck[] = []
  /** What is up, for sending for its players again. */
  let loaded: SoundtrackSpec | null = null
  let status: SoundtrackState = 'none'
  let generation = 0
  let wanted = false
  let speed = 1
  let muted = false
  /** The show's time as last followed: the floor the clock keeps to while it plays. */
  let shown = 0
  let changed = () => {}
  let toldPlayer: (playing: boolean) => void = () => {}
  /** A play waiting to hear whether the browser let it start. */
  let pending: ((answer: Answer) => void) | null = null
  let patience = 0
  /** Counts plays and pauses, so a play that waited knows that it has been overtaken. */
  let asked = 0
  /** Plays asked for while the players were still loading. */
  let waiting: (() => void)[] = []
  /** They wait no longer: the players have come, or will not, or nobody wants them now. */
  const flush = () => {
    const now = waiting
    waiting = []
    for (const fn of now) fn()
  }

  const set = (next: SoundtrackState) => {
    if (next === status) return
    status = next
    // The shimmer stands until every player is ready (or none will be); then the players fade in over it.
    host.classList.toggle('yt-loading', next === 'loading')
    if (next !== 'loading') flush()
    changed()
  }

  /** The cue the show is in at `t`: the last to have come in. */
  const at = (t: number): Deck | null => {
    let found: Deck | null = null
    for (const d of decks) if (d.cue.at <= t + 1e-6) found = d
    return found
  }

  /**
   * Where a cue is done, in seconds of show: at its `until`, or where its video runs out, whichever is first. A show
   * may run on past its music (Voyage's last seconds are silent), and a player sent past its video's end starts it
   * again from the top.
   */
  const end = (d: Deck): number => {
    const length = d.player && d.ready ? d.player.getDuration() : 0
    return length > 0 ? Math.min(d.cue.until, d.cue.at + length - d.cue.from - 0.05) : d.cue.until
  }

  /** There is nothing more to hear of a cue where the show is now. */
  const over = (d: Deck): boolean => d.done || d.state === ENDED || shown >= end(d)

  /** Where a cue's video should be at show time `t`. */
  const videoAt = (d: Deck, t: number) => d.cue.from + (t - d.cue.at)

  /** How loud a cue should be at `t`, 0 to 1: its fades, and nothing before it is in or after it is out. */
  const level = (d: Deck, t: number): number => {
    const { at: a, until, fadeIn, fadeOut } = d.cue
    if (t < a || t >= until) return 0
    const up = fadeIn > 0 ? Math.min(1, (t - a) / fadeIn) : 1
    const down = fadeOut > 0 && Number.isFinite(until) ? Math.min(1, (until - t) / fadeOut) : 1
    return Math.max(0, Math.min(up, down))
  }

  const setVolume = (d: Deck, v: number) => {
    const n = Math.round(v * 100)
    if (!d.player || !d.ready || n === d.volume) return
    d.volume = n
    d.player.setVolume(n)
  }

  /**
   * Muted when the viewer has muted, or while it runs unheard (early, or warming). Volume 0 is not enough: an unmuted
   * player at volume 0 is put up to 5 by YouTube on its own a moment later (seen on the first buffering after
   * `unMute`), and since `setVolume` sends only changes, the 0 is not sent again, so a cue running early was heard
   * at 5 under the one before it.
   */
  const hush = (d: Deck, silent: boolean) => {
    if (muted || silent) d.player!.mute()
    else d.player!.unMute()
  }

  const start = (d: Deck, t: number, early: boolean) => {
    if (!d.player || !d.ready) return
    if (d.warm === 'on') d.warm = 'done'
    d.running = true
    d.done = false
    d.early = early
    d.toldAt = performance.now()
    d.ear.reset()
    d.player.setPlaybackRate(speed)
    hush(d, early)
    setVolume(d, early ? 0 : level(d, t))
    d.player.seekTo(Math.max(0, videoAt(d, t)), true)
    d.player.playVideo()
  }

  const stop = (d: Deck) => {
    // Stopped mid-warm: it warms again when the show next plays towards it.
    if (d.warm === 'on') d.warm = 'no'
    d.running = false
    d.early = false
    d.toldAt = performance.now()
    if (d.player && d.ready) d.player.pauseVideo()
  }

  /**
   * A cue running early, silently, put on the show's time before it is heard. A player comes out of a start or a
   * seek later than asked, by a few tenths of a second, so it is sent that much ahead next time, and it is judged
   * again once it has been running a moment.
   */
  const ontime = (d: Deck, t: number) => {
    const now = performance.now()
    if (d.state !== PLAYING || now - d.movingAt < 250 || now - d.toldAt < 250) return
    const off = d.cue.at + d.player!.getCurrentTime() - d.cue.from - t
    if (Math.abs(off) <= TRUE) return
    d.lead = Math.max(0, Math.min(1.5, d.lead - off))
    d.toldAt = now
    d.movingAt = now
    d.player!.seekTo(videoAt(d, t) + d.lead, true)
  }

  /** Where a cue will be started from: as far before its entry as `PREROLL` runs it, or its video's first second. */
  const parkAt = (d: Deck) => Math.max(0, d.cue.from - PREROLL * speed)

  /** Play a cue ahead of its entry, silently, to have YouTube fetch it; `follow` parks it once it has played a moment. */
  const warmUp = (d: Deck) => {
    if (!d.player || !d.ready) return
    d.warm = 'on'
    d.toldAt = performance.now()
    hush(d, true)
    setVolume(d, 0)
    d.player.setPlaybackRate(speed)
    d.player.seekTo(parkAt(d), true)
    d.player.playVideo()
  }

  const park = (d: Deck) => {
    d.warm = 'done'
    d.toldAt = performance.now()
    d.player!.pauseVideo()
    d.player!.seekTo(parkAt(d), true)
  }

  /** Which player is seen: the one being heard, or the first before anything is. */
  const raise = (top: Deck | null) => {
    for (const d of decks) d.box.classList.toggle('on', d === (top ?? decks[0]))
  }

  /** Put every cue where the show is at `t`: the one it is in running, the rest stopped, the next one ready. */
  const arrange = (t: number) => {
    const now = at(t)
    raise(now)
    for (const d of decks) {
      const inside = d === now && t < end(d)
      if (wanted && inside) start(d, t, false)
      else if (d.running || d.warm === 'on') stop(d)
    }
  }

  const settlePlay = (answer: Answer) => {
    window.clearInterval(patience)
    const done = pending
    pending = null
    if (done && answer === 'refused') {
      // The show goes back to waiting for a press, and so does every player: none may sound under a stopped show.
      wanted = false
      keepTime(false)
      for (const x of decks) if (x.running) stop(x)
    }
    done?.(answer)
  }

  /** All that are to come have come. */
  const ready = () => {
    if (decks.every((d) => d.ready || d.gone)) set('ready')
  }

  /**
   * A cue that is not to be had. The others play on, and the show finds out on getting to it. With none left there is no
   * music; nor is YouTube wanted for the rest of it where there is a file that has it all.
   */
  const lose = (d: Deck) => {
    stop(d)
    d.gone = true
    d.ready = false
    if (d === at(shown)) {
      // The show is in it, and will stand there: nothing else may sound on under that.
      for (const x of decks) if (x.running) stop(x)
      settlePlay('failed')
    }
    if (loaded?.src || decks.every((x) => x.gone)) set('failed')
    else ready()
  }

  function stateChange(d: Deck, state: number): void {
    if (state === PLAYING && d.state !== PLAYING) d.movingAt = performance.now()
    d.state = state
    if (d !== at(shown)) return
    if (state === PLAYING) settlePlay(null)
    // News that follows our own word to it closely is its answer; later news is somebody's hand on YouTube's player.
    else if (state === PAUSED && performance.now() - d.toldAt > ECHO) {
      // Asked to play and left paused, long after its seek has settled: the browser wants a gesture first. (A pause
      // close on our own word is the seek's echo, and a refusal that stays silent is caught by the wait in `begin`.)
      if (pending) settlePlay('refused')
      // Any other is seen in its `pulse` as well: the viewer's hand, a call, or WebKit stopping a cue the moment it is
      // made heard, because no press was behind its first play.
      else if (d.running) toldPlayer(false)
    }
  }

  /** Start the cue the show is in, and hear whether the browser lets it. */
  function begin(): Promise<Answer> {
    arrange(shown)
    const d = at(shown)
    if (d?.gone) return Promise.resolve('failed')
    // Every later cue is warmed now, inside the viewer's press, once. WebKit lets a player sound only if it was played
    // during a gesture: one first played by the timer minutes later, as a cue running early before its entry is, is
    // stopped the moment it is made heard (pass 143: Voyage's hand-over at 126.5 s, and the show stood waiting there
    // for good). Played muted here and parked, it may sound later. Elsewhere it is only an early fetch.
    for (const x of decks) {
      if (!x.blessed && x.ready && x.cue.at > shown && !x.running && x.warm !== 'on') {
        x.blessed = true
        warmUp(x)
      }
    }
    if (!d || shown >= end(d)) return Promise.resolve(null)
    const began = performance.now()
    return new Promise<Answer>((resolve) => {
      pending = resolve
      patience = window.setInterval(() => {
        // Playing all along, with no news of it: asked to play while already playing (turned on again, having run
        // muted), WebKit sends no state change, and the wait would call it refused (pass 145).
        if (d.player?.getPlayerState() === PLAYING) return settlePlay(null)
        // Sought since past where any cue is heard (beyond its music's end, or between cues): there is nothing to
        // start, so nothing was refused, as when play is pressed there (above). Without this, a seek past the end
        // while it waited read as a refusal, and the show was put back where play was pressed and stopped.
        const there = at(shown)
        if (!there || shown >= end(there)) return settlePlay(null)
        if (d.state === PAUSED && performance.now() - began > PATIENCE) settlePlay('refused')
      }, 500)
    })
  }

  /** Gives up on players that never say they are ready (`READY_WITHIN`). */
  let readyBy = 0
  /** When the show's time was last followed, so a hidden tab can carry it on. And when it last moved. */
  let followedAt = 0
  let movedAt = 0
  let api: YouTubeSoundtrack

  /**
   * A tab in the background draws no frames, so the page stops telling the music where the show is, but the music
   * plays on, and the next cue must still come in on time. So while it plays the music also keeps its own time,
   * a few times a second: where the cue being heard is, or, between cues, the wall carried on from the last word.
   */
  let keeper = 0
  const keepTime = (on: boolean) => {
    window.clearInterval(keeper)
    keeper = on
      ? window.setInterval(() => {
          if (!wanted || status !== 'ready' || !document.hidden) return
          const heard = api.position()
          api.follow(heard ?? shown + ((performance.now() - followedAt) / 1000) * speed)
        }, 200)
      : 0
  }

  return (api = {
    load(spec: SoundtrackSpec | null) {
      const mine = ++generation
      asked++
      loaded = spec?.youtube?.length ? spec : null
      wanted = false
      keepTime(false)
      settlePlay(null)
      flush()
      for (const d of decks) d.player?.destroy()
      host.replaceChildren()
      decks = []
      shown = 0
      host.hidden = !spec?.youtube?.length
      if (!spec?.youtube?.length) {
        host.classList.remove('yt-loading')
        set('none')
        return
      }
      status = 'loading'
      host.classList.add('yt-loading')
      changed()
      decks = spec.youtube.map((c) => {
        const box = document.createElement('div')
        box.className = 'yt-deck'
        const mount = document.createElement('div')
        box.append(mount)
        host.append(box)
        return { cue: settle(c), player: null, box, ready: false, gone: false, state: UNSTARTED, running: false, early: false, volume: -1, toldAt: 0, lead: 0, movingAt: 0, says: NaN, saysSince: 0, done: false, warm: 'no', blessed: false, ear: listener() }
      })
      raise(null)
      window.clearTimeout(readyBy)
      readyBy = window.setTimeout(() => {
        if (mine !== generation || status !== 'loading') return
        console.warn(`shows: YouTube's player was not ready within ${READY_WITHIN / 1000}s`)
        for (const d of decks) if (mine === generation && !d.ready && !d.gone) lose(d)
      }, READY_WITHIN)
      loadApi().then(
        (YT) => {
          if (mine !== generation) return
          for (const d of decks) {
            const mount = d.box.firstElementChild as HTMLElement
            d.player = new YT.Player(mount, {
              host: 'https://www.youtube-nocookie.com',
              width: '100%',
              height: '100%',
              videoId: d.cue.id,
              playerVars: {
                playsinline: 1,
                controls: 0,
                disablekb: 1,
                rel: 0,
                iv_load_policy: 3,
                fs: 0,
                start: Math.floor(d.cue.from),
                origin: location.origin,
              },
              events: {
                onReady: () => {
                  // Too late: given up on, and the show has gone on without it.
                  if (mine !== generation || d.gone) return
                  d.ready = true
                  d.player!.getIframe().title = 'The music, on YouTube'
                  ready()
                },
                onStateChange: (e) => {
                  if (mine === generation) stateChange(d, e.data)
                },
                onError: (e) => {
                  if (mine !== generation) return
                  console.warn(`shows: YouTube would not play ${d.cue.id} (error ${e.data})`)
                  lose(d)
                },
                onAutoplayBlocked: () => {
                  if (mine === generation && d === at(shown)) settlePlay('refused')
                },
              },
            })
          }
        },
        (err) => {
          if (mine !== generation) return
          console.warn(`shows: ${err instanceof Error ? err.message : err}`)
          for (const d of decks) if (mine === generation) lose(d)
        },
      )
    },
    state: () => status,
    position() {
      if (!wanted || status === 'failed') return null
      // Asked for, and its players still coming: the show is where it was asked from.
      if (status !== 'ready') return shown
      const d = at(shown)
      // Before the first cue, and past the end of one, there is nothing to hear: the wall carries the show on.
      if (!d || over(d)) return null
      if (!d.player || !d.running || d.early) return shown
      // So it does past a cue that YouTube has started again from the top as it ran out (`ranOut`).
      if (ranOut(shown, end(d), d.cue.at + d.player.getCurrentTime() - d.cue.from)) {
        stop(d)
        d.done = true
        return null
      }
      const moving = d.state === PLAYING
      const heard = d.cue.at + (d.ear.hear(d.player.getCurrentTime(), moving, d.player.getPlaybackRate() || speed, performance.now()) - d.cue.from)
      // Never behind what was shown: a player that starts late holds the picture until it catches up.
      return Math.max(heard, shown)
    },
    pulse() {
      if (status === 'failed' || !decks.length) return { state: 'failed', at: NaN }
      if (!wanted) return { state: 'stopped', at: NaN }
      const now = performance.now()
      // The players are on their way, and have a limit of their own (`READY_WITHIN`).
      if (status !== 'ready') return { state: 'waiting', at: NaN, got: now }
      const d = at(shown)
      if (d?.gone) return { state: 'failed', at: NaN }
      if (!d || over(d)) return { state: 'over', at: NaN }
      const says = d.player!.getCurrentTime()
      if (says !== d.says) [d.says, d.saysSince] = [says, now]
      const got = d.player!.getVideoLoadedFraction?.() ?? 0
      if (d.state === PLAYING) {
        const since = now - d.saysSince
        return { state: since < REPORTS ? 'going' : 'waiting', at: says, got: since < ADVERT ? now : got }
      }
      // Paused, and not as the echo of our own word to it, nor still to say whether it may play (`begin`).
      if (d.state === PAUSED && !pending && now - d.toldAt > ECHO) return { state: 'stopped', at: NaN }
      return { state: 'waiting', at: NaN, got }
    },
    follow(t) {
      followedAt = performance.now()
      if (t !== shown) movedAt = followedAt
      shown = t
      const now = at(t)
      // Started on YouTube's own player, and not by us. That may be a moment after our own word to it, so it is looked
      // at, and not only listened to: news that comes then is taken for the answer.
      if (now?.state === PLAYING && !now.running && now.warm !== 'on' && now.movingAt > now.toldAt && followedAt - now.toldAt > ECHO) toldPlayer(true)
      if (!wanted || status !== 'ready') return
      if (now?.gone) {
        // It has come to one that is not to be had, and will stand there. What is still to be heard of the last stops too.
        for (const d of decks) if (d.running || d.warm === 'on') stop(d)
        return
      }
      for (const d of decks) {
        if (!d.player || !d.ready) continue
        const lead = d.cue.at - t
        if (d === now) {
          if (t >= end(d)) {
            if (d.running) stop(d)
            continue
          }
          if (d.early) {
            // Its entry: it has been running silently, and is heard from here.
            d.early = false
            hush(d, false)
            raise(d)
          } else if (!d.running && !over(d)) {
            // Its entry, with nothing to run early from (a video from its first second): in now.
            start(d, t, false)
            raise(d)
          }
          setVolume(d, level(d, t))
        } else if (lead > 0 && lead <= PREROLL * speed && d.cue.from >= lead && !d.running) {
          // Next in, and its video has room before its entry: start it now, silently, so it is running when it is heard.
          start(d, t, true)
        } else if (lead > 0 && d.early) {
          setVolume(d, 0)
          ontime(d, t)
        } else if (lead > 0 && d.warm === 'on') {
          setVolume(d, 0)
          if (d.state === PLAYING && performance.now() - d.movingAt >= WARM_FOR) park(d)
        } else if (lead > 0 && lead <= WARM * speed && d.warm === 'no' && !d.running) {
          // Coming up: fetch it now, while there is time, rather than at its entry.
          warmUp(d)
        } else if (lead <= 0 && d.running) {
          // Still sounding after the next has come in: it plays out to its own end and fade. But where the next does not
          // start, the show stands, and there it is not to sound on by itself.
          setVolume(d, level(d, t))
          if (t >= end(d) || followedAt - movedAt > ALONE) stop(d)
        }
      }
    },
    async play(t, { press, fresh } = {}) {
      if (!loaded) return 'failed'
      // It would not come. It is sent for once more.
      if (status === 'failed' || at(t)?.gone) {
        if (!fresh) return 'failed'
        api.load(loaded)
      }
      const mine = ++asked
      settlePlay(null)
      shown = Math.max(0, t)
      if (!press && !(await maySound())) return 'refused'
      if (mine !== asked) return null
      wanted = true
      followedAt = performance.now()
      keepTime(true)
      // The players may still be coming. The music is asked for, so the picture waits for it, as it waits for a file.
      if (status === 'loading') await new Promise<void>((resolve) => waiting.push(resolve))
      if (mine !== asked) return null
      return (status as SoundtrackState) === 'ready' ? begin() : 'failed'
    },
    pause() {
      asked++
      wanted = false
      keepTime(false)
      settlePlay(null)
      flush()
      // Ours, and any the viewer started from YouTube's own player.
      for (const d of decks) if (d.running || d.warm === 'on' || d.state === PLAYING || d.state === BUFFERING) stop(d)
    },
    seek(t) {
      shown = Math.max(0, t)
      for (const d of decks) d.ear.reset()
      if (wanted) arrange(shown)
      else raise(at(shown))
    },
    setSpeed(next) {
      speed = next
      for (const d of decks) if (d.player && d.ready) d.player.setPlaybackRate(next)
    },
    setMuted(next) {
      muted = next
      for (const d of decks) {
        if (!d.player || !d.ready) continue
        hush(d, d.early || d.warm === 'on')
      }
    },
    onChange(fn) {
      changed = fn
    },
    onPlayer(fn) {
      toldPlayer = fn
    },
    report() {
      const d = at(shown)
      return d?.player && d.ready ? d.cue.at + d.player.getCurrentTime() - d.cue.from : null
    },
  })
}
