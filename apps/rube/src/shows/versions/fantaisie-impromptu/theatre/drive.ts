import { clamp, glide, track } from './pen'
import { WEIGHT } from './geo'
import { CUE, NOTES, at, lastBefore, quarters } from './music'

/**
 * What turns, and how far. One weight falls the height of the house in the length of the piece; it turns the great
 * wheel, the great wheel turns the shaft, and the shaft goes round once a bar. It is let go by the ball at the first
 * note and stands on the cellar floor at the last.
 */

/** The brake comes off as the treadle goes down; the shaft gathers way through the held note. */
const OFF = CUE.strike + 0.18
const w3 = (quarters(CUE.left + 0.01) - quarters(CUE.left)) / 0.01 / 4
const wEnd = (quarters(CUE.chords + 0.01) - quarters(CUE.chords)) / 0.01 / 4
/** The shaft stops on the last chord, a hair after it, as the weight touches down. */
export const STOP = CUE.final + 0.12

/** The shaft's turns since bar 1: a turn a bar, so its twelve teeth and its sixteen are the two hands' notes. */
export function turns(t: number): number {
  if (t <= OFF) return turns0
  if (t < CUE.left) {
    const T = CUE.left - OFF
    const u = (t - OFF) / T
    return 2 - (w3 * T * (1 - u * u)) / 2
  }
  if (t <= CUE.chords) return quarters(t) / 4
  const T = STOP - CUE.chords
  const u = clamp((t - CUE.chords) / T)
  return 136 + wEnd * T * (u - (u * u) / 2)
}
const turns0 = 2 - (w3 * (CUE.left - OFF)) / 2
const turnsEnd = 136 + (wEnd * (STOP - CUE.chords)) / 2

/** How much of the piece's work is done: 0 at the first note, 1 at the last. */
export const spent = (t: number): number => (turns(t) - turns0) / (turnsEnd - turns0)

/** The weight's middle: at the top of its shaft to begin with, on the floor at the end. */
export function weightY(t: number): number {
  const y = WEIGHT.top + (WEIGHT.floor - WEIGHT.h / 2 - WEIGHT.top) * spent(t)
  // Its landing: a small bump, once.
  const u = t - STOP
  return u > 0 && u < 0.5 ? y - 0.1 * Math.sin((u / 0.5) * Math.PI) * (1 - u / 0.5) : y
}

/**
 * How high the sea runs: each crank's pin rides in a slot and is thrown outward the faster it goes, so the throw is
 * what the music is doing. Cells, from the middle of the disc to the pin.
 */
export const surge = track([
  [CUE.strike, 0.1], [CUE.left, 0.16], [CUE.right, 0.42], [at(7), 0.62], [CUE.thunder, 0.74], [at(17), 0.7], [at(21), 0.62], [at(24), 0.5],
  [at(28), 0.72], [CUE.flaps, 0.86], [CUE.stairs, 0.95], [at(40), 0.86], [CUE.largo, 0.62], [CUE.song, 0.22],
  [at(50), 0.15], [CUE.stars, 0.15], [CUE.whale, 0.16], [at(68), 0.24], [CUE.turn2, 0.2], [CUE.last, 0.14], [at(82), 0.15],
  [at(85), 0.62], [CUE.thunder2, 0.86], [at(95), 0.84], [at(101), 0.62], [CUE.ship, 0.78], [at(108), 0.95], [CUE.overboard, 1.08], [CUE.coda, 1.12],
  [at(122), 1.05], [at(125), 0.8], [at(127), 0.5], [CUE.sun, 0.3], [at(133), 0.17], [CUE.chords, 0.1], [CUE.final, 0.06],
])
/** The storm, 0 to 1: the surge between a calm and a full gale. */
export const storm = (t: number): number => clamp((surge(t) - 0.24) / 0.5)

/* ------------------------------------------------------------------ the pawls */

/** A pawl is let down onto its wheel when its hand comes in, and lifted off when that hand has nothing to say. */
export const pawl12 = track([[CUE.strike, 0], [at(2, 3), 0], [CUE.left - 0.02, 1], [at(34, 3), 1], [at(35, 1), 0], [CUE.largo - 0.5, 0], [CUE.largo, 1], [at(112, 3), 1], [at(113, 1), 0], [CUE.final, 0]])
export const pawl16 = track([[CUE.strike, 0], [at(4, 3), 0], [CUE.right, 1], [at(40, 3), 1], [CUE.largo, 0], [at(82, 3), 0], [CUE.presto, 1], [at(136, 3), 1], [CUE.chords, 0], [CUE.final, 0]])

/** The clicks: every note of each hand while its pawl is down. */
export const CLICKS12: readonly number[] = NOTES.filter((n) => n.h === 'L' && pawl12(n.t + 0.02) > 0.9 && Math.abs(n.q * 3 - Math.round(n.q * 3)) < 1e-3).map((n) => n.t)
export const CLICKS16: readonly number[] = NOTES.filter((n) => n.h === 'R' && pawl16(n.t + 0.02) > 0.9 && Math.abs(n.q * 4 - Math.round(n.q * 4)) < 1e-3).map((n) => n.t)
/** How long since the last click of a list, seconds. */
export function since(list: readonly number[], t: number): number {
  const i = lastBefore(list, t)
  return i < 0 ? Infinity : t - list[i]
}

/* ------------------------------------------------------------------ the light */

/** The curtain: up on the storm, once the frame has come up to it. 0 down, 1 up. */
export const curtain = (t: number): number => glide(t, at(7), at(9, 3))
