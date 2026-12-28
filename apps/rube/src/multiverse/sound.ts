import recording from './goldberg-ishizaka.m4a'

/**
 * What it all sounds like, if it is asked for.
 *
 * The Goldberg Variations, played on the piano by Kimiko Ishizaka (the Open Goldberg Variations, CC0): the Aria, then
 * Variatio 1 and Variatio 4, joined into one recording of about eight minutes that plays round and round
 * (`goldberg-ishizaka.m4a`, `ATTRIBUTION.txt`).
 *
 * It is one audio element, made and fetched only when sound is first asked for, so nothing of it is loaded before.
 * Sound is asked for by a tap or a key, and `play()` is called inside that gesture, which is what lets a phone start
 * it. A phone may stop it later without being asked: the page goes to the background, a call or another app takes the
 * sound, the screen locks. So whenever the page is looked at again, and on every later touch or key, it is started
 * again if it should be playing and is not. It plays while it is on and the multiverse is not paused.
 */

/** How loud the recording is played, of its own level. */
const LEVEL = 0.9
/** Seconds it takes to come in, and to go. */
const FADE_IN = 1.2
const FADE_OUT = 0.25

export class Sound {
  on = false
  private audio: HTMLAudioElement | null = null
  private held = false
  /** Where the fade has got to, 0 to 1, and when it was last moved on. */
  private level = 0
  private faded = 0
  private fading = 0
  /** A play that was refused, so it is not asked for again on every frame, only on a gesture or a return. */
  private refused = false

  constructor() {
    const again = () => {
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
    for (const type of ['pointerup', 'touchend', 'keydown'] as const) addEventListener(type, again, { passive: true, capture: true })
  }

  /** Sound on or off. Called from the tap or key that asked, so the first play is inside that gesture. */
  toggle(): boolean {
    this.on = !this.on
    this.refused = false
    if (this.on) this.make()
    this.settle()
    return this.on
  }

  /** Whether the multiverse is paused: the music waits with it. */
  hold(paused: boolean): void {
    if (paused === this.held) return
    this.held = paused
    this.refused = false
    this.settle()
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
    this.audio = audio
  }

  private wanted(): boolean {
    return this.on && !this.held
  }

  /** Start or stop the element to match what is wanted, and fade to it. */
  private settle(): void {
    const audio = this.audio
    if (!audio) return
    if (this.wanted()) {
      if (audio.paused && !this.refused) {
        const p = audio.play()
        p?.catch(() => {
          this.refused = true
        })
      }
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
