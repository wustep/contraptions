import { Autoplay, asMusic, elementOf, onReturn, type Answer, type How } from '../../../../src/ui/autoplay'
import recording from './goldberg-ishizaka.m4a'

/**
 * What it all sounds like.
 *
 * The Goldberg Variations, played on the piano by Kimiko Ishizaka (the Open Goldberg Variations, CC0): the Aria, then
 * Variatio 1 and Variatio 4, joined into one recording of about eight minutes that plays round and round
 * (`goldberg-ishizaka.m4a`, `ATTRIBUTION.txt`).
 *
 * It is one audio element. Sound is on unless whoever is here turned it off before, which is kept in localStorage.
 * It begins to load after the first picture is painted, and is asked to play at once. How it starts, and what is done
 * where it does not or where a phone stops it later, is the same as in a show (`src/ui/autoplay.ts`): the picture waits
 * for it. It plays while it is on and the multiverse is not paused.
 */

/** How loud the recording is played, of its own level. */
const LEVEL = 0.9
/**
 * And the least that it is ever set to, which nobody hears. Not nothing: Safari and Firefox let an element that is
 * turned all the way down play by itself, and then stop it as it is turned up.
 */
const LEAST = 0.02
/** Seconds it takes to come in, and to go. */
const FADE_IN = 1.2
const FADE_OUT = 0.25
/**
 * Where it is kept that it was turned off. Not under `multiverse:sound`, as it was: it could be turned off there by a
 * press that was meant to have it heard, when the browser held it back, and was then off for good with nothing to press.
 */
const KEPT = 'multiverse:music'

function kept(): boolean {
  try {
    return localStorage.getItem(KEPT) !== 'off'
  } catch {
    // Nowhere to have written it.
    return true
  }
}

export class Sound {
  readonly auto: Autoplay
  private readonly off: () => void
  private on = kept()
  private audio: HTMLAudioElement | null = null
  private element: ReturnType<typeof elementOf> | null = null
  private paused = false
  /** Where the fade has got to, 0 to 1, and when it was last moved on. */
  private level = 0
  private faded = 0
  private stopping = 0

  /**
   * Nothing is asked of it until `start`. `changed` hears when it has come, or stopped, or is not to be had; `begun`, when
   * it was off or paused and has been started from elsewhere, as with a headset's button, so that the picture can go too.
   */
  constructor(changed: () => void, private readonly begun: () => void) {
    this.auto = new Autoplay({
      ask: (how) => this.ask(how),
      pulse: () => this.element?.pulse() ?? { state: 'waiting', at: NaN },
      changed: () => {
        if (this.auto.lost) this.audio?.pause()
        changed()
      },
    })
    this.off = onReturn(() => this.auto.returned())
  }

  /** Another mode has come in: nothing more is heard of it. */
  destroy(): void {
    this.off()
    // What was still being asked for is not wanted any more.
    this.paused = true
    this.auto.rest()
    clearTimeout(this.stopping)
    this.audio?.pause()
    this.audio?.remove()
    // Or the rest of it goes on being fetched.
    this.audio?.removeAttribute('src')
    this.audio?.load()
  }

  /** The page is up. */
  start(): void {
    this.settle(false)
  }

  /** Whether it is on, and not gone on without. */
  get sounds(): boolean {
    return this.on && !this.auto.lost
  }

  /**
   * Sound on or off. Called from the tap or key that asked, so the play is inside that gesture. Remembered for the next
   * visit, but not where it is turned off with everything standing still for it: that is to go on without it now, and the
   * next visit is not to be silent for that.
   */
  toggle(): void {
    this.on = !this.sounds
    // Turned on, it is tried again even where it had been gone on without.
    this.auto.lost = false
    try {
      if (this.on || !this.auto.waits) localStorage.setItem(KEPT, this.on ? 'on' : 'off')
    } catch {
      // Then it is only for now.
    }
    this.settle(true)
  }

  /** Whether the multiverse is paused: the music waits with it. Called from the press, as `toggle` is. */
  hold(paused: boolean): void {
    this.paused = paused
    this.settle(true)
  }

  /** The press that it was waiting for. */
  press(): void {
    if (this.wanted) this.auto.want(true)
  }

  /** On every frame: how it is doing, and as loud as it is to be by now. */
  look(): void {
    this.auto.look()
    const now = performance.now()
    const dt = Math.min(0.1, (now - this.faded) / 1000)
    this.faded = now
    const level = this.auto.phase === 'playing' ? Math.min(1, this.level + dt / FADE_IN) : Math.max(0, this.level - dt / FADE_OUT)
    if (level === this.level || !this.audio) return
    this.level = level
    this.audio.volume = LEVEL * Math.max(LEAST, level * level * (3 - 2 * level))
  }

  private get wanted(): boolean {
    return this.sounds && !this.paused
  }

  /** Ask for it, or let it fade and stop. */
  private settle(press: boolean): void {
    clearTimeout(this.stopping)
    this.stopping = 0
    if (this.wanted) return this.auto.want(press)
    this.auto.rest()
    this.stopping = window.setTimeout(() => {
      this.stopping = 0
      this.audio?.pause()
    }, FADE_OUT * 1000)
  }

  private async ask({ press, fresh }: How): Promise<Answer> {
    // The first picture and the opening come first; the recording is fetched after them. A press is not kept waiting.
    if (!press && !this.audio) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
      if (!this.wanted) return null
    }
    const audio = (this.audio ??= this.make())
    const element = (this.element ??= elementOf(audio))
    if (fresh) {
      const at = audio.currentTime
      audio.load()
      audio.currentTime = at
    }
    return element.play()
  }

  private make(): HTMLAudioElement {
    asMusic()
    const audio = new Audio()
    audio.preload = 'auto'
    audio.loop = true
    audio.setAttribute('playsinline', '')
    audio.hidden = true
    audio.volume = LEVEL * LEAST
    audio.src = recording
    // Started from elsewhere. While it fades it still plays, so what is told of then is only how it was last asked here.
    audio.addEventListener('play', () => { if (!this.wanted && !this.stopping && !audio.paused) this.begun() })
    document.body.append(audio)
    return audio
  }
}
