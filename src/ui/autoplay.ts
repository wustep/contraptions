/**
 * Motion goes with sound: how the music starts on every page whose picture moves to it (Shows, Theater, the
 * Multiverse), and what is done where it does not.
 *
 * A browser may let a page sound by itself, or want a press first. It may say yes and play nothing, give no answer at
 * all, or stop what was playing: for a call, for another app, for a tab that was left. So no promise is taken for music.
 * It is playing when its own clock is seen to move. Until then the picture stands where it is. And where it will not
 * come by itself there is one large button (`play-over.ts`), and one press starts both.
 *
 *   rest      nothing is asked of it: it is off, or paused by hand. The picture is its own master.
 *   asking    asked for, and not heard yet. The picture waits, and there is nothing to press: it is on its way.
 *   playing   heard. The picture goes with it.
 *   held      it does not come by itself. The picture waits, and there is the button.
 *
 * It is held when the browser refuses it, when it was cut short twice, when something else has stopped it, when it says
 * that it plays and its clock stands (`STILL`), when no more of it comes (`DRY`), or when it cannot be had at all. A
 * press asks again. So does coming back to a page whose music was stopped, or given up, while nobody looked: the
 * browser may well allow it now, and if it does not, it is held. And held or not, it is playing again the moment it is
 * heard.
 *
 * Where it is not to be had even by hand, the picture goes on without it (`lost`), and through every pause after that,
 * until the page has it tried again or there is other music.
 *
 * It keeps no timers and knows nothing of what plays. It is told the time and looks at a pulse, so that a check can
 * drive it (`npm run check:autoplay`).
 */

/** How the music is doing: as it is found, and not as it was promised. */
export interface Pulse {
  /**
   *   going     it says that it is playing, so its clock ought to move
   *   waiting   it would play, but what it needs has not come
   *   stopped   it stands still, and was not asked to
   *   failed    it cannot be had
   *   over      there is nothing to hear now, and the picture goes on without it
   */
  state: 'going' | 'waiting' | 'stopped' | 'failed' | 'over'
  /** Its own clock, which moves as it sounds and at no other time: `NaN` while it is being put somewhere. */
  at: number
  /** How much of it has come: anything that grows as more does, so that a slow line is told from a dead one. */
  got?: number
}

/** What came of asking: why it will not play; or null, nothing against it, which is not yet music. */
export type Answer = 'refused' | 'interrupted' | 'failed' | null

/** How it is asked. In a press, it is to be asked before anything is waited for: a browser counts no other. */
export interface How {
  press?: boolean
  /** What there was of it came to nothing, so it is to be fetched again. */
  fresh?: boolean
}

export type Phase = 'rest' | 'asking' | 'playing' | 'held'
export type Why = 'refused' | 'interrupted' | 'stopped' | 'still' | 'dry' | 'failed'

export interface Music {
  /** Ask it to play. */
  ask(how: How): Promise<Answer>
  pulse(): Pulse
  /** The phase has changed. */
  changed(): void
  /** The time, and whether nobody is looking: the page's own, but for a check. */
  wall?(): number
  hidden?(): boolean
}

/** Milliseconds that the picture goes on alone when its music stands still: about as long as that takes to be noticed. */
const GRACE = 600
/**
 * That it may say it is playing with its clock standing still. A computer that is busy may take a second over it, and
 * headphones longer to wake, and where it is on its way there is to be no button, not for a moment either.
 */
export const STILL = 3000
/** And that it may go without any more of it coming. */
export const DRY = 10000
/** How soon a play that was cut short is asked for again. Once. */
const AGAIN = 150
/**
 * The most that one look counts for. A page too busy to look has not been waiting all that while. But one in the
 * background has: it may be let look no more than once a minute.
 */
const LOOK = 250
/** The fastest that any music is played. */
const FASTEST = 4
/** Presses in a row that may come to nothing before the picture goes on without it: nobody is kept from that for good. */
const VAIN = 3

const sounds = (p: Pulse): boolean => p.state === 'going' || p.state === 'waiting'

export class Autoplay {
  phase: Phase = 'rest'
  /** What it is held for. */
  why: Why | null = null
  /** There was a press behind it, and it has not been heard since. */
  pressed = false
  /**
   * It was asked for by hand, and is not to be had even so. The picture goes on without it, and the page is to say so.
   * It is not wanted again by going on after a pause, but where the page is told to try it again, which puts this back.
   */
  lost = false
  /** How long it has not been heard, in milliseconds looked at: since it was asked for, or since its clock last moved. */
  quiet = 0

  private readonly music: Music
  private readonly wall: () => number
  private readonly hidden: () => boolean
  /** Counts the askings, so that what comes of an earlier one is let go by. */
  private asked = 0
  private answered = false
  private retried = false
  private vain = 0
  /** What there is of it has come to nothing. And this time it was sent for again. */
  private spent = false
  private fresh = false
  /** Somebody has looked at this page. */
  private visited: boolean
  /** It was held with nobody looking. */
  private unseen = false
  /** When it is to be asked again by itself; `Infinity` for when somebody is looking. */
  private again = 0
  private was: Pulse = { state: 'stopped', at: NaN }
  private still = 0
  private dry = 0
  private looked = 0

  constructor(music: Music) {
    this.music = music
    this.wall = music.wall ?? (() => performance.now())
    this.hidden = music.hidden ?? (() => document.hidden)
    this.visited = !this.hidden()
  }

  /** The picture is to stand where it is: the music it moves to has been asked for, and is not to be heard. */
  get waits(): boolean {
    return this.phase === 'asking' || this.phase === 'held' || (this.phase === 'playing' && this.quiet > GRACE)
  }

  /** The music is wanted. Called from a press, it is asked inside that press. */
  want(press = false): void {
    const { state } = this.music.pulse()
    const fresh = (this.fresh = state === 'failed' || this.spent)
    this.pressed = press
    this.retried = this.lost = false
    // Going already, and only turned down: it need not be asked, nor waited for. If that is not so it soon shows.
    if (this.phase === 'rest' && !fresh && state === 'going') this.heard()
    else this.begin({ press, fresh })
  }

  /** It is not wanted: turned off, or paused by hand. */
  rest(): void {
    this.asked++
    this.again = this.vain = 0
    this.why = null
    this.pressed = false
    if (this.phase === 'rest') return
    this.phase = 'rest'
    this.music.changed()
  }

  /** There is other music now. What came of the last is nothing against it. */
  anew(): void {
    this.lost = this.spent = false
    this.rest()
  }

  /** See how it is doing. On every frame; and now and then in the background, where a page goes on by itself there. */
  look(): void {
    const now = this.wall()
    const since = Math.max(0, now - this.looked)
    const seen = !this.hidden()
    const dt = seen ? Math.min(LOOK, since) : since
    this.looked = now
    this.visited ||= seen
    if (this.phase === 'rest') return
    const { was } = this
    const p = (this.was = this.music.pulse())
    // A step of its own clock, and no longer than there has been time for, give or take the second that YouTube rounds
    // to. A leap is no sound: that is from where it stood to where it was put.
    const step = p.at - was.at
    if (sounds(was) && sounds(p) && step > 0 && step < 1 + (since / 1000) * FASTEST) return this.heard()
    if (this.phase === 'held') return
    if (p.state === 'over') {
      // Nothing to hear here, so nothing to wait for. But first, whether it may be heard further on.
      if (this.answered || this.phase === 'playing' || (this.still += dt) >= STILL) this.heard()
      return
    }
    if (p.state === 'failed') return this.hold('failed')
    // For a page that was opened in a tab behind, Chromium fetches no music until it is looked at.
    if (!seen && !this.visited) return
    if (this.again) {
      if (now >= this.again) this.begin({})
      return
    }
    if (seen) this.quiet += dt
    // It may stand still, or be stopped, for want of somebody looking. What does not come is given up even so, or Theater
    // would stop at it; and is asked for again when somebody does.
    if (p.state === 'waiting') {
      this.still = 0
      this.dry = p.got === was.got ? this.dry + dt : 0
      if (this.dry >= DRY) this.hold('dry')
    } else if (!seen) return
    // It was playing, or has just said that it would, and something else has stopped it.
    else if (p.state === 'stopped' && (this.phase === 'playing' || this.answered)) this.hold('stopped')
    else if ((this.still += dt) >= STILL) this.hold('still')
  }

  /** The page is looked at again, after the background or out of the browser's memory. */
  returned(): void {
    this.looked = this.wall()
    this.still = 0
    this.retried = false
    if (this.phase === 'rest' || (this.phase === 'held' && !this.unseen)) return
    const { state } = this.music.pulse()
    if (this.phase === 'held' || this.again || state === 'stopped' || state === 'failed') this.begin({ fresh: (this.fresh = state === 'failed' || this.spent) })
  }

  private begin(how: How): void {
    const id = ++this.asked
    // Asked again while it is on its way, it comes no sooner: a dead line is as dead for all the tapping at it.
    if (this.phase !== 'asking') this.dry = 0
    this.phase = 'asking'
    this.why = null
    this.answered = false
    this.again = this.still = this.quiet = 0
    this.was = { state: 'stopped', at: NaN, got: this.was.got }
    this.looked = this.wall()
    const told = (answer: Answer) => {
      if (id === this.asked) this.told(answer)
    }
    this.music.ask(how).then(told, () => told('failed'))
    this.music.changed()
  }

  private told(answer: Answer): void {
    this.answered = true
    // Nothing against it, and then it is for its clock to show; or heard already, whatever is said.
    if (!answer || this.phase !== 'asking') return
    // Cut short, by another load as often as not. That is not a no: once more.
    if (answer === 'interrupted' && !this.retried) {
      this.retried = true
      this.again = this.wall() + AGAIN
    }
    // A page that nobody is looking at may be refused for that alone. It is asked again when somebody is.
    else if (this.hidden() && answer !== 'failed') this.again = Infinity
    else this.hold(answer)
  }

  private heard(): void {
    this.still = this.dry = this.again = this.quiet = this.vain = 0
    this.spent = false
    if (this.phase === 'playing') return
    this.phase = 'playing'
    this.why = null
    this.pressed = false
    this.music.changed()
  }

  private hold(why: Why): void {
    this.asked++
    this.again = 0
    this.why = why
    this.unseen = this.hidden()
    this.spent = why === 'failed' || why === 'dry' || why === 'still'
    if (this.pressed) this.vain++
    // A press is worth something in any case. What cannot be had, sent for again by hand, is gone on without at once;
    // what is only kept back is waited for, up to a point.
    this.lost = this.pressed && ((this.fresh && (why === 'failed' || why === 'dry')) || this.vain >= VAIN)
    this.phase = this.lost ? 'rest' : 'held'
    this.music.changed()
  }
}

/* ------------------------------------------------------------------ the page's part */

/** Hears when the page is looked at again: a tab come back to, or a page that the browser had put by. Returns the way to stop. */
export function onReturn(back: () => void): () => void {
  const seen = () => {
    if (!document.hidden) back()
  }
  const shown = (e: PageTransitionEvent) => {
    if (e.persisted) seen()
  }
  document.addEventListener('visibilitychange', seen)
  addEventListener('pageshow', shown)
  return () => {
    document.removeEventListener('visibilitychange', seen)
    removeEventListener('pageshow', shown)
  }
}

/** Play it as music, as a music player would: an iPhone's silent switch keeps an audio context quiet otherwise. */
export function asMusic(): void {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (!session) return
  try {
    session.type = 'playback'
  } catch {
    // Then it is whatever the browser makes of it.
  }
}

/** An audio element, asked and looked at as `Music` wants it. */
export function elementOf(audio: HTMLAudioElement): { play(): Promise<Answer>; pulse(): Pulse } {
  let got = 0
  for (const type of ['progress', 'loadedmetadata', 'loadeddata', 'canplay']) audio.addEventListener(type, () => got++)
  return {
    play: () => audio.play().then(() => null, (err: unknown) => {
      const name = (err as DOMException | null)?.name
      return name === 'NotAllowedError' ? 'refused' : name === 'AbortError' ? 'interrupted' : 'failed'
    }),
    pulse: () => ({
      state: audio.error ? 'failed' : audio.paused ? 'stopped' : audio.seeking || audio.readyState < 3 ? 'waiting' : 'going',
      at: audio.seeking || !audio.readyState ? NaN : audio.currentTime,
      got,
    }),
  }
}

/** Nothing, for a twentieth of a second: a WAV of 400 samples. */
function silence(): string {
  const bytes = new Uint8Array(444).fill(128)
  const view = new DataView(bytes.buffer)
  const put = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  put(0, 'RIFF')
  view.setUint32(4, 436, true)
  put(8, 'WAVEfmt ')
  // Sixteen bytes of what it is: plain samples, one channel, 8000 a second, a byte each.
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, 8000, true)
  view.setUint32(28, 8000, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  put(36, 'data')
  view.setUint32(40, 400, true)
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`
}

/**
 * Whether the browser would let sound start now, with no press behind it. For players that cannot say so themselves
 * until they have loaded (YouTube's), or at all (an audio context, which only goes on waiting). It is asked with a
 * moment of silence at full volume: one that wants a press refuses that as it would music, at once. At volume 0 it
 * would not do: WebKit and Firefox let that through, and stop it when it is turned up.
 */
export async function maySound(): Promise<boolean> {
  const nav = navigator as Navigator & { getAutoplayPolicy?: (type: 'mediaelement') => string }
  try {
    const says = nav.getAutoplayPolicy?.('mediaelement')
    if (says) return says === 'allowed'
  } catch {
    // Then it is asked the other way.
  }
  // Somebody has pressed something here before: then it is for the player itself to say.
  if (navigator.userActivation?.hasBeenActive) return true
  const audio = new Audio(silence())
  return Promise.race([
    audio.play().then(() => true, (err: unknown) => (err as DOMException | null)?.name !== 'NotAllowedError'),
    // No answer is not a no: the music itself is asked, and looked at.
    new Promise<boolean>((resolve) => setTimeout(resolve, 400, true)),
  ])
}
