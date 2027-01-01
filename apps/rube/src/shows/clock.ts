/**
 * A show's clock. It runs from zero to the show's length and stops there,
 * at any of the transport's speeds, and it has two ways of knowing the time.
 *
 * On its own it counts the wall clock, the way Machine's does. With a
 * soundtrack it is told the time instead: `heard` answers with where the
 * recording is, in seconds of show, and while it answers the clock is
 * exactly that. The picture follows the music, never the other way about,
 * so the two cannot drift: a recording that stalls holds the picture with
 * it, and at 2× the picture is wherever the doubled recording has got to.
 * When `heard` has nothing to say — no soundtrack, one that is turned off,
 * one that has run out before the show has — the clock carries on from the
 * last thing it heard. But while `waits` says that the music has been asked
 * for and is not to be heard, it stands: a show never runs on ahead of it.
 *
 * Pure: the wall clock is handed in, so the headless checks can drive it.
 */

import { SPEEDS } from '../../../../src/ui/view'

/** The transport's stops: Machine's, so every mode offers the same seven. */
export const SHOW_SPEEDS = SPEEDS

export interface TransportOptions {
  /** Seconds of show. */
  duration: number
  /** The wall clock, in milliseconds. */
  wall?: () => number
  /** Where the soundtrack is, in seconds of show, or null when it has no say. */
  heard?: () => number | null
  /** Whether the music is being waited for (`src/ui/autoplay.ts`). */
  waits?: () => boolean
  /** Round and round: past the end is the start again, and the show never ends. */
  loop?: boolean
}

export class Transport {
  readonly duration: number
  readonly loop: boolean
  private readonly wall: () => number
  private readonly heard: () => number | null
  private readonly waits: () => boolean
  private base = 0
  private origin = 0
  private running = false
  private rate = 1

  constructor(options: TransportOptions) {
    this.duration = options.duration
    this.loop = !!options.loop
    this.wall = options.wall ?? (() => performance.now())
    this.heard = options.heard ?? (() => null)
    this.waits = options.waits ?? (() => false)
  }

  private clamp(t: number): number {
    const at = Number.isFinite(t) ? t : 0
    if (this.loop) {
      // Taken round the circle: the end is the start.
      const u = at % this.duration
      return u < 0 ? u + this.duration : u
    }
    return Math.max(0, Math.min(this.duration, at))
  }

  now(): number {
    if (!this.running) return this.base
    const wall = this.wall()
    // Anchored every time it is asked: where the music is, or that much further on by the wall. So a recording that
    // drops out is carried on from there, and one that is waited for finds the show where it was last seen.
    if (!this.waits()) this.base = this.clamp(this.heard() ?? this.base + ((wall - this.origin) / 1000) * this.rate)
    this.origin = wall
    return this.base
  }

  get playing(): boolean {
    return this.running
  }

  get speed(): number {
    return this.rate
  }

  /** At the end, with nowhere left to run. A loop never is. */
  get ended(): boolean {
    return !this.loop && this.now() >= this.duration
  }

  play(): void {
    if (this.running) return
    this.origin = this.wall()
    this.running = true
  }

  pause(): void {
    if (!this.running) return
    this.base = this.now()
    this.running = false
  }

  /**
   * Go to `t`, and answer with where that came to once held to the show's
   * length. The answer is what the soundtrack is sent to: asking `now()` for
   * it would be asking the music, which has not moved yet.
   */
  seek(t: number): number {
    this.base = this.clamp(t)
    this.origin = this.wall()
    return this.base
  }

  setSpeed(speed: number): void {
    this.base = this.now()
    this.origin = this.wall()
    this.rate = speed
  }
}

export { clockText } from '../../../../src/ui/view'
