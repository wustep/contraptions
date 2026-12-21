import played from '../../../../../../../scripts/shows/plans/fantaisie-performance.json'

/**
 * The clock: Chopin's Fantaisie-Impromptu, Op. 66, as `scripts/shows/fantaisie-render.py` plays it. That script made
 * the recording from these notes, so nothing here is measured off the sound: a note's time is when its hammer lands in
 * the file. Show time is the file's time. `check:shows` holds the show to it.
 *
 *   bars   1–  4   a struck G sharp; the left hand alone      the ball falls the height of the house; the works start
 *   bars   5– 40   the storm, C sharp minor                   the ball is the thunder
 *   bars  41– 42   Largo                                      the storm is struck
 *   bars  43– 82   the song, D flat major, four times         the ball is the moon
 *   bars  83–118   the storm again, Presto                    the ball is the thunder, and falls among the waves
 *   bars 119–128   the coda, loud and then dying down         the ship alone
 *   bars 129–138   the song, in the bass                      the ball is the sun
 */

export type Voice = 'tune' | 'echo' | 'run' | 'fill' | 'bass' | 'figure' | 'second' | 'chord' | 'grace'
export interface Note {
  /** When it is struck, show seconds. */
  t: number
  /** When its key comes up. */
  e: number
  /** MIDI pitch. */
  p: number
  /** Velocity, 1 to 127. */
  v: number
  h: 'L' | 'R'
  r: Voice
  /** The bar, from 1. */
  b: number
  /** Quarters into the bar. */
  q: number
}
interface Played {
  duration: number
  lead: number
  beats: number[]
  rms: number[]
  notes: Note[]
}
const m = played as unknown as Played

/** The recording's length, seconds. */
export const RECORDING = m.duration
/** The first note: the G sharp. */
export const FIRST = m.lead
export const NOTES: readonly Note[] = m.notes
/** Every quarter of the piece, seconds, and the end of the last bar. */
export const BEATS: readonly number[] = m.beats
export const BARS = (BEATS.length - 1) / 4

/** Show time of `beat` quarters into `bar`, by the pulse: 0 is the downbeat. */
export function at(bar: number, beat = 0): number {
  const q = Math.max(0, Math.min(BEATS.length - 1, (bar - 1) * 4 + beat))
  const i = Math.min(BEATS.length - 2, Math.floor(q))
  return BEATS[i] + (BEATS[i + 1] - BEATS[i]) * (q - i)
}

/** The notes of a stretch of bars, in order. */
export function notes(from: number, to: number, keep: (n: Note) => boolean = () => true): Note[] {
  return NOTES.filter((n) => n.b >= from && n.b < to && keep(n))
}

/** When the note at a place in the score was struck: the first of a chord's. Falls back to the pulse. */
export function struck(bar: number, beat: number, hand?: 'L' | 'R'): number {
  let best = Infinity
  for (const n of NOTES) if (n.b === bar && Math.abs(n.q - beat) < 1e-3 && (!hand || n.h === hand)) best = Math.min(best, n.t)
  return Number.isFinite(best) ? best : at(bar, beat)
}

/** The tune's own notes in a stretch of bars, long enough to act on (a trill's or a run's little notes left out). */
export const tune = (from: number, to: number): Note[] => notes(from, to, (n) => n.r === 'tune')

/* The pulse as a smooth function of time: quarters since bar 1, a monotone cubic through every beat, so that a wheel
 * geared to it leans into a rubato and never jerks at a beat. */
const slope: number[] = (() => {
  const d: number[] = []
  for (let i = 0; i < BEATS.length - 1; i++) d.push(1 / (BEATS[i + 1] - BEATS[i]))
  const out = [d[0]]
  for (let i = 1; i < d.length; i++) out.push((2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))
  out.push(d[d.length - 1])
  return out
})()

/** Quarters since bar 1's downbeat at show time `t`; it runs on at the ends at the pulse it has there. */
export function quarters(t: number): number {
  const last = BEATS.length - 1
  if (t <= BEATS[0]) return (t - BEATS[0]) * slope[0]
  if (t >= BEATS[last]) return last + (t - BEATS[last]) * slope[last]
  let lo = 0
  let hi = last - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (BEATS[mid] <= t) lo = mid
    else hi = mid - 1
  }
  const h = BEATS[lo + 1] - BEATS[lo]
  const u = (t - BEATS[lo]) / h
  const u2 = u * u
  const u3 = u2 * u
  return lo * (2 * u3 - 3 * u2 + 1) + slope[lo] * h * (u3 - 2 * u2 + u) + (lo + 1) * (3 * u2 - 2 * u3) + slope[lo + 1] * h * (u3 - u2)
}

/** Loudness at `t`, 0 to 1, between the tenths of a second measured. */
const TOP = Math.max(...m.rms)
export function loud(t: number): number {
  const f = Math.max(0, t) * 10
  const i = Math.floor(f)
  if (i >= m.rms.length - 1) return m.rms[m.rms.length - 1] / TOP
  return (m.rms[i] + (m.rms[i + 1] - m.rms[i]) * (f - i)) / TOP
}

/** The last index of `list` (times, in order) at or before `t`; -1 before the first. */
export function lastBefore(list: readonly number[], t: number): number {
  let lo = -1
  let hi = list.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (list[mid] <= t) lo = mid
    else hi = mid - 1
  }
  return lo
}

/** The places the show turns on. */
export const CUE = {
  /** The G sharp: the ball lands on the treadle. */
  strike: FIRST,
  /** The left hand comes in: the first wheel. */
  left: at(3),
  /** The right hand comes in: the second. */
  right: at(5),
  /** The octaves, forte: the thunder run. */
  thunder: at(13),
  /** The theme again: the wind drum. */
  wind: at(25),
  /** The long chromatic fall: the flaps. */
  flaps: at(35),
  /** Fortissimo: the stairs. */
  stairs: at(37),
  largo: at(41),
  /** The song: the moon. */
  song: at(43),
  /** The song, fuller: the stars. */
  stars: at(51),
  /** Its turn: a star comes loose. */
  turn: at(59),
  /** The song from the heart: the whale. */
  whale: at(63),
  turn2: at(71),
  /** The song, remembered. */
  last: at(75),
  /** Presto. */
  presto: at(83),
  thunder2: at(91),
  echo2: at(95),
  /** The theme: on the ship. */
  ship: at(103),
  overboard: at(113),
  stairs2: at(115),
  coda: at(119),
  /** The song in the bass: the sun. */
  sun: at(129),
  chords: at(137),
  final: at(138),
} as const
