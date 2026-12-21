import { R, type Pt } from '../../../../parts'

/**
 * Where everything stands: one house, cut open from ridge to footing, in units of its own (`UNIT` show cells each).
 * The stage floor is y = 0, up is negative, and the middle of the stage is x = 0. The stage's opening is 32 by 18, a
 * 16:9 picture, so a frame 18 units tall on its middle is the play and nothing else.
 */

/** The ball: a cannonball to the ship. */
export const BR = 0.42
/** Show cells a unit: what makes the stage's own ball the size of ours. */
export const UNIT = R / BR

export const STAGE = { x0: -16, x1: 16, y0: -18, y1: 0 }
/** The house's insides: loft over the stage, cellar under it, a wing on either side the height of the house. */
export const HOUSE = { x0: -31, x1: 31, wall: 1.5, eave: -33.4, ridge: -43, cellar: 15, foot: 16.6 }
/** The proscenium's piers, either side of the stage. */
export const PIER = { in: 16, out: 18 }
/** The floor over the stage, that the loft's works stand on, and the stage's own. */
export const GRID = { y0: -20, y1: -18 }
export const FLOOR = { y0: 0, y1: 1.2 }

/* ------------------------------------------------------------------ the left wing */

/** Where the ball waits at the top of the house, on a trapdoor. */
export const PERCH: Pt = [-19.9, -30.6]
/** The treadle under it: a board on a pivot at its left end. */
export const TREADLE = { x: -19.9, pivot: [-21.4, 13.6] as Pt, len: 3.1, up: 0.4, down: 0.12 }
/** The lift of cups: an endless chain between two wheels, up on its left side and over the top. */
export const CUPS = { x: -23.4, r: 1.05, reach: 1.6, top: -30.3, foot: 12.65, n: 18 }
/** The great weight that drives it all, in its own corner, and the sheave its rope goes over. */
export const WEIGHT = { x: -29.5, top: -26.4, floor: 15.0, h: 3.9, w: 2.2 }
export const SHEAVE = { x: -28.5, y: -30.6, r: 1.0 }
/** The great wheel, whose drum the rope comes off, and the second wheel it drives. */
export const GREAT = { x: -26.6, y: 5.9, r: 2.35, drum: 0.85 }
export const SECOND = { x: -25.45, y: 8.45, r: 1.9, pinion: 0.45, pulley: 1.55 }
export const BRAKE = { pivot: [-29.4, 2.5] as Pt, tip: [-23.0, 2.5] as Pt, shoe: -26.6 }

/* ------------------------------------------------------------------ the cellar */

/** The shaft that everything turns on: two ratchet wheels on it, twelve teeth and sixteen. */
export const SHAFT = { x: -9, y: 10.2, r12: 3.3, r16: 1.95, pulley: 0.62, small: 0.45 }
/** The sea's crank discs: five pairs, either side of the middle, each in mesh with the next. */
export const CRANK = { y: 4.4, r: 1.5, rows: 5 }
export const crankX = (row: number, side: -1 | 1): number => side * (row + 1) * 3
/** The gutter from the foot of the stairs back to the middle of the house: the ball's middle, end to end. */
export const GUTTER: { from: Pt; to: Pt } = { from: [28.0, 13.55], to: [2.25, 14.0] }

/* ------------------------------------------------------------------ the sea */

/** The five rows of waves, back to front: where each one's still water is. */
export const rowY = (row: number): number => -6.0 + row * 1.34

/* ------------------------------------------------------------------ the loft */

/** The thunder run: three long troughs, each falling the other way. The ball's middle, end to end. */
export const RUN: readonly { from: Pt; to: Pt }[] = [
  { from: [-20.4, -30.6], to: [20.1, -29.2] },
  { from: [19.5, -27.4], to: [-20.1, -26.0] },
  { from: [-19.5, -24.3], to: [20.7, -22.9] },
]
/** The height of trough `n` at `x`. */
export function runY(n: number, x: number): number {
  const { from, to } = RUN[n]
  return from[1] + ((x - from[0]) / (to[0] - from[0])) * (to[1] - from[1])
}
/** The fourteen cords let down through the loft, a paddle on each in every trough and a bolt below. Four bars are sixteen beats: the ball lands on the first, and fetches up at the trough's end on the last. */
export const CORDS = 14
export const cordX = (i: number): number => -17.55 + i * 2.7
/** Where its bolt hangs. The two end cords come down over the piers, and are led in to the stage over a pair of sheaves. */
export const boltX = (i: number): number => Math.max(-15.75, Math.min(15.75, cordX(i)))
/** The peg in the third trough that works loose, and the board it holds. */
export const PEG = { x: 5.4, x0: 4.45, x1: 6.35 }
/** The wind drum: slats round two hoops, under a strap of canvas. */
export const DRUM = { x: 25.2, y: -24.6, r: 3.75, slats: 16 }
/** Where a ball sits in it, `a` round from the bottom, toward the right. */
export const inDrum = (a: number, drop = 0): Pt => [DRUM.x + (DRUM.r - 0.2 - BR) * Math.sin(a), DRUM.y + drop + (DRUM.r - 0.2 - BR) * Math.cos(a)]
/** The barrel that lets the stars down. */
export const BARREL = { y: -21.35, r: 0.62, x0: -14.5, x1: 14.5 }

/* ------------------------------------------------------------------ the right wing */

/** The flaps: thirty, one for every note of the long fall after its first. */
export const FLAPS = 30
export const flapAt = (i: number): Pt => [25.2 + ((20.6 - 25.2) * i) / (FLAPS - 1) + (i % 2 ? 0.5 : -0.5), -20.3 + ((-4.15 + 20.3) * i) / (FLAPS - 1)]
/** The nine great steps, one for every octave of the left hand. */
export const STEPS = 9
export const stepAt = (k: number): Pt => [20.4 + k * 1.05, -2.3 + k * 1.69]
/** A tread, from where the ball lands on it: how far back it goes, how far forward, and how thick it is. */
export const TREAD = { back: 0.95, front: 0.38, thick: 0.52 }
/** The rocker at the foot of the steps. */
export const DISH = { x: 29.2, y: 13.1, r: 2.2 }

/* ------------------------------------------------------------------ the middle */

/** The lift for whatever is in the sky: two guides from the cellar to the loft, and the cradle's ends of travel. */
export const HEAVEN = { x: 0, foot: 12.9, top: -25.35, gauge: 2.35 }
/** The cradle: a crescent, the outside of one circle and the inside of another. The ball lies at the bottom of the inside. */
export const CRADLE = { r: 2.0, in: 2.2, up: 1.5, tip: 1.14 }
/** Where the ball lies in the cradle, its middle at `c`, tipped `a` to the right: always at the lowest place there is. */
export const inCradle = (c: Pt, a: number): Pt => [c[0] + CRADLE.up * Math.sin(a), c[1] - CRADLE.up * Math.cos(a) + CRADLE.in - BR]
