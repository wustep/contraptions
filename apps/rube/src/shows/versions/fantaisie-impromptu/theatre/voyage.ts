import type { Pt } from '../../../../parts'
import { BR, rowY } from './geo'
import { surge, turns } from './drive'
import { TAU, clamp, glide, lerp, ring, smooth, track } from './pen'
import { CUE, at, struck } from './music'

/**
 * The ship's voyage, and the sea that carries it. A row of waves is one board on two cranks that turn together, so it
 * goes round in a circle and never tilts; the rows turn alternately one way and the other, as their discs mesh. The
 * ship stands on a post between the second row and the third, and rides on both.
 */

/** Which way round row `r` goes, 1 clockwise: the middle disc goes the other way, and each turns the next. */
export const way = (row: number): 1 | -1 => (row % 2 ? -1 : 1)
/** The disc's angle for row `r` at `t`, radians: a turn a bar. */
export const crankAngle = (row: number, t: number): number => way(row) * (turns(t) * TAU + row * 0.9) - 0.6 * row
/** Where row `r`'s board has been carried to, from where it hangs still. */
export function rowAt(row: number, t: number): Pt {
  const a = crankAngle(row, t)
  const s = surge(t)
  return [Math.cos(a) * s, Math.sin(a) * s]
}

/** The deck, from the ship's middle: how high it is over the water, and how far the ball can roll on it. */
export const DECK = { y: -1.55, half: 2.35 }
const WATER = (rowY(1) + rowY(2)) / 2 - 0.2

/** The ship's middle along the stage. */
export const shipX = track([
  [0, -9], [CUE.right, -9], [CUE.thunder, -7], [at(17), -5.4], [CUE.wind, -6.8], [at(30), -3.6], [CUE.flaps, -2], [CUE.stairs, -3], [CUE.largo, -4.6], [CUE.song, -6.8],
  [at(47), -8.0], [CUE.stars, -8.5], [CUE.whale, -8.6], [CUE.last, -8.2], [CUE.presto, -6.4], [CUE.thunder2, -1.2], [at(92, 3), 1.35], [at(95), 2.6], [at(99), 4.4], [at(104), 4.4], [CUE.overboard, 2.2], [CUE.coda, -1.5], [at(123), -6.6], [CUE.sun, -9.2], [at(133), -7.2], [CUE.final, -6.3], [CUE.final + 8, -6.1],
])

/** Where the ball is along the deck, from the middle, the bow's end positive: from end to end, a bar each way. */
const ends: [number, number][] = []
for (let b = 104; b <= 113; b++) ends.push([struck(b, 0, 'R'), b % 2 ? 1 : -1])
/** The first is where it falls. */
const ONTO = 0.35
export function deckS(t: number): number {
  if (t <= CUE.ship) return ONTO
  let t0: number = CUE.ship
  let s0 = ONTO
  for (const [t1, s1] of ends) {
    if (t < t1) {
      const u = (t - t0) / (t1 - t0)
      // It gathers way down the slope and fetches up hard.
      const f = u * u * (2.1 - 1.1 * u)
      return lerp(s0, s1 * DECK.half, f)
    }
    t0 = t1
    s0 = s1 * DECK.half
  }
  return DECK.half
}
export const DECK_HITS: readonly number[] = [CUE.ship, ...ends.map((e) => e[0])]

/** Bow down: the ship leans over ahead of the ball and sends it along. */
const plunge = (() => {
  const keys: [number, number][] = [[CUE.ship, 0], [CUE.ship + 0.25, 0.03]]
  let t0: number = CUE.ship
  for (const [t1, s1] of ends) {
    keys.push([t0 + (t1 - t0) * 0.5, s1 * 0.15])
    t0 = t1
  }
  keys.push([CUE.overboard, 0.24], [CUE.overboard + 0.7, -0.1], [CUE.overboard + 1.5, 0])
  return track(keys)
})()

export interface Ship {
  x: number
  y: number
  /** Bow down, radians. */
  a: number
}
export function shipAt(t: number): Ship {
  const s = surge(t)
  const [, b] = rowAt(1, t)
  const [cx, c] = rowAt(2, t)
  // The weight of the ball coming down on it, once.
  const drop = ring(t, CUE.ship, 0.34, 1.7, 2.6)
  const y = WATER + (b + c) * 0.42 - s * 0.45 + drop
  const swell = 0.17 * clamp(s / 0.9) * Math.sin(turns(t) * TAU - 0.4) + 0.014 * Math.sin(turns(t) * TAU * 0.5)
  const busy = smooth(t, CUE.ship - 0.6, CUE.ship) * (1 - smooth(t, CUE.overboard, CUE.overboard + 1.6))
  const gust = 0.1 * glide(t, CUE.wind, CUE.wind + 1.4) * (1 - glide(t, CUE.flaps, CUE.stairs)) + 0.1 * glide(t, at(85), at(86)) * (1 - glide(t, at(91), at(93)))
  return { x: shipX(t) + cx * 0.32 * (1 - 0.6 * busy), y, a: swell * (1 - 0.72 * busy) + plunge(t) + gust }
}
/** A place on the ship, in its own axes, out on the stage. */
export function aboard(s: Ship, x: number, y: number): Pt {
  const c = Math.cos(s.a)
  const n = Math.sin(s.a)
  return [s.x + x * c - y * n, s.y + x * n + y * c]
}
/** The deck's height at `x` along it: it dips in the waist. */
export const deckY = (x: number): number => DECK.y + 0.16 * (1 - (x / 3.2) ** 2)
export const onDeck = (t: number): Pt => {
  const x = deckS(t)
  return aboard(shipAt(t), x, deckY(x) - BR)
}
