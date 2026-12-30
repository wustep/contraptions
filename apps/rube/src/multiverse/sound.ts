import recording from './goldberg-ishizaka.m4a'

/**
 * What it all sounds like.
 *
 * The Goldberg Variations, played on the piano by Kimiko Ishizaka (the Open Goldberg Variations, CC0): the Aria, then
 * Variatio 1 and Variatio 4, joined into one recording of about eight minutes that plays round and round
 * (`goldberg-ishizaka.m4a`, `ATTRIBUTION.txt`).
 *
 * It is one audio element. Sound is on unless whoever is here turned it off before, which is kept in localStorage.
 * It begins to load after the first picture is painted, and tries to play at once. Where the browser will not let it
 * play without a hand on the page, the first touch or key anywhere starts it. A phone may stop it later without being
 * asked: the page goes to the background, a call or another app takes the sound, the screen locks. So whenever the page
 * is looked at again, and on every later touch or key, it is started again if it should be playing and is not. It plays
 * while it is on and the multiverse is not paused.
 */

/** How loud the recording is played, of its own level. */
const LEVEL = 0.9
/** Seconds it takes to come in, and to go. */
const FADE_IN = 1.2
const FADE_OUT = 0.25
const KEPT = 'multiverse:sound'
/**
 * What may be taken for a hand on the page. A phone may allow none of the beginnings of a touch, only its end; a wheel
 * is hardly ever allowed, but is tried as well.
 */
const FIRST = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown', 'wheel'] as const
/** Later touches and keys, for when the phone has stopped it. */
const LATER = ['pointerup', 'touchend', 'keydown'] as const

function kept(): boolean {
  try {
    return localStorage.getItem(KEPT) !== 'off'
  } catch {
    // Nowhere to have written it.
    return true
  }
}

/** Browsers that can tell whether sound may start by itself. Ask for audible media: the recording starts at volume 0. */
function autoplayAllowed(): boolean {
  const nav = navigator as Navigator & { getAutoplayPolicy?: (type: 'mediaelement') => string }
  try {
    return nav.getAutoplayPolicy?.('mediaelement') === 'allowed'
  } catch {
    return false
  }
}

export class Sound {
  on = kept()
  /** The browser would not play it, and it waits for a touch or a key. */
  blocked = false
  private audio: HTMLAudioElement | null = null
  private held = false
  /** Where the fade has got to, 0 to 1, and when it was last moved on. */
  private level = 0
  private faded = 0
  private fading = 0
  /** A play that was refused, so it is not asked for again on every frame, only on a gesture or a return. */
  private refused = false
  private waiting = false
  private asked = 0
  private initial = true

  constructor() {
    const again = () => {
      if (!this.audio && this.on && !this.initial) this.make()
      this.refused = false
      this.settle()
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') again()
      // Gone to the background: some phones stop the sound without saying so until later.
    })
    addEventListener('pageshow', again)
    addEventListener('focus', again)
    // Any later touch or key is a gesture a phone will let sound start on.
    for (const type of LATER) addEventListener(type, (e) => {
      if (this.waiting || this.turnsOff(e)) return
      this.gesture()
    }, { passive: true, capture: true })

    if (this.on) this.wait()
    // The first picture and the opening come first; the recording is fetched after them.
    requestAnimationFrame(() => setTimeout(() => {
      this.initial = false
      if (this.on && !this.audio) {
        this.make()
        this.settle()
      }
    }, 0))
  }

  /** Sound on or off. Called from the tap or key that asked, so the play is inside that gesture. Remembered for the next visit. */
  toggle(): boolean {
    this.on = !this.on
    try {
      localStorage.setItem(KEPT, this.on ? 'on' : 'off')
    } catch {
      // Then it is only for now.
    }
    this.refused = false
    this.blocked = false
    if (this.on) {
      this.make()
      this.wait()
      // Turned on again before the fade out was over.
      const audio = this.audio!
      if (!audio.paused && this.wanted()) {
        if (this.pending) this.play()
        else this.started()
      }
    } else {
      this.asked++
      this.done()
    }
    this.settle()
    return this.on
  }

  /** The play button on the opening: start the music, inside the tap. */
  start(): void {
    if (!this.on) return
    this.gesture()
  }

  /** Whether the multiverse is paused: the music waits with it. */
  hold(paused: boolean): void {
    if (paused === this.held) return
    this.held = paused
    this.refused = false
    this.settle()
  }

  private readonly first = (e: Event): void => {
    if (!this.on || this.turnsOff(e)) return
    this.gesture()
  }

  /** A hand that is about to turn sound off should not start it first. During the opening it only hurries the opening on. */
  private turnsOff(e: Event): boolean {
    if (!this.on || document.documentElement.classList.contains('opening')) return false
    if (e instanceof KeyboardEvent) return !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'm'
    return e.target instanceof Element && !!e.target.closest('[data-key="m"]')
  }

  private gesture(): void {
    if (!this.wanted()) return
    this.make()
    this.refused = false
    const audio = this.audio!
    // A touch that began before may have left a play waiting, which the phone will refuse; the end of the touch is asked again.
    if (this.waiting && this.blocked && audio.paused === false && this.pending) this.play()
    this.settle()
  }

  private pending = false

  private wait(): void {
    if (this.waiting) return
    this.waiting = true
    // Before the canvas and anything else hear of it.
    for (const type of FIRST) window.addEventListener(type, this.first, { passive: true, capture: true })
  }

  private done(): void {
    if (!this.waiting) return
    this.waiting = false
    for (const type of FIRST) window.removeEventListener(type, this.first, { capture: true })
  }

  private started(): void {
    const audio = this.audio
    if (!audio || audio.paused || !this.wanted()) return
    this.pending = false
    this.refused = false
    this.blocked = false
    this.done()
    this.fade()
  }

  private make(): void {
    if (this.audio) return
    // Play it as music, even with the iPhone's silent switch on, as a music player would.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) {
      try {
        session.type = 'playback'
      } catch {
        // Then it is whatever the browser makes it.
      }
    }
    const audio = new Audio()
    audio.preload = 'auto'
    audio.loop = true
    audio.setAttribute('playsinline', '')
    audio.hidden = true
    audio.volume = 0
    audio.src = recording
    document.body.append(audio)
    // Stopped by the phone rather than by us: try again when it can be.
    audio.addEventListener('pause', () => {
      if (this.wanted() && !document.hidden) setTimeout(() => this.settle(), 50)
    })
    audio.addEventListener('playing', () => this.started())
    this.audio = audio
  }


  private wanted(): boolean {
    return this.on && !this.held
  }

  private play(): void {
    const audio = this.audio!
    const id = ++this.asked
    this.pending = true
    const no = (error: unknown) => {
      if (id !== this.asked) return
      this.pending = false
      this.refused = true
      if (!this.on) return
      const denied = typeof error === 'object' && error !== null && 'name' in error && error.name === 'NotAllowedError'
      const interrupted = typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
      // Loading can interrupt a play, and the first attempt can fail before the recording is ready.
      // Neither means the browser refused autoplay when it says that autoplay is allowed.
      if (this.wanted() && !this.retried && !audio.error && (interrupted || (denied && autoplayAllowed()))) {
        this.retried = true
        const again = () => {
          audio.removeEventListener('canplay', again)
          audio.removeEventListener('error', again)
          clearTimeout(timer)
          if (id !== this.asked) return
          this.refused = false
          if (this.wanted()) this.settle()
        }
        let timer: ReturnType<typeof setTimeout> | undefined
        if (audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) timer = setTimeout(again, 0)
        else {
          audio.addEventListener('canplay', again)
          audio.addEventListener('error', again)
        }
        this.wait()
        return
      }
      this.blocked = this.blocked || denied
      this.wait()
    }
    try {
      const p = audio.play()
      if (p) p.then(() => {
        if (id !== this.asked) return
        this.started()
      }, no)
    } catch (error) {
      no(error)
    }
  }

  /** One more try by itself, after a first play that was interrupted or came too early. */
  private retried = false

  /** Start or stop the element to match what is wanted, and fade to it. */
  private settle(): void {
    const audio = this.audio
    if (!audio) return
    if (this.wanted()) {
      if (audio.paused && !this.refused) this.play()
    }
    this.fade()
  }

  private fade(): void {
    if (this.fading) return
    this.faded = performance.now()
    const tick = () => {
      const audio = this.audio!
      const now = performance.now()
      const dt = Math.min(0.1, (now - this.faded) / 1000)
      this.faded = now
      const up = this.wanted() && !audio.paused
      this.level = up ? Math.min(1, this.level + dt / FADE_IN) : Math.max(0, this.level - dt / FADE_OUT)
      audio.volume = LEVEL * this.level * this.level * (3 - 2 * this.level)
      if (!up && this.level === 0) {
        this.fading = 0
        if (!audio.paused) audio.pause()
        return
      }
      if (up && this.level === 1) {
        this.fading = 0
        return
      }
      this.fading = requestAnimationFrame(tick)
    }
    this.fading = requestAnimationFrame(tick)
  }
}
