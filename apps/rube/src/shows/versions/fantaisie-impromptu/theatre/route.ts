import type { Pt } from '../../../../parts'
import { BR, CORDS, CUPS, DISH, GUTTER, HEAVEN, PEG, PERCH, RUN, STEPS, TREADLE, cordX, flapAt, inCradle, inDrum, runY, stepAt } from './geo'
import { clamp, glide, lerp, ring, smooth, track } from './pen'
import { CUE, NOTES, at, notes, struck } from './music'
import { turns } from './drive'
import { onDeck } from './voyage'
import { BallPath, G, Route } from './path'

/**
 * The ball's whole journey. In the storm it is the thunder, in the song it is the moon, in the storm again the thunder,
 * and at the end the sun; and between them it is a ball in the works, falling, carried and rolling, every arrival on a
 * note.
 */

/* ------------------------------------------------------------------ the treadle */

/** It falls the height of the house, to land on the first note. */
const treadleAngle0 = TREADLE.up
/** The board's angle, its right end up: knocked down by the ball, and caught there. */
export function treadleAngle(t: number): number {
  const u = t - CUE.strike
  if (u <= 0) return treadleAngle0
  const f = clamp(u / 0.13)
  return lerp(TREADLE.up, TREADLE.down, f * f) + ring(t, CUE.strike + 0.13, 0.05, 4.2, 5)
}
/** The ball's middle, `d` along the board from its pivot. */
export function onTreadle(d: number, a: number): Pt {
  const lift = BR + 0.12
  return [TREADLE.pivot[0] + d * Math.cos(a) - lift * Math.sin(a), TREADLE.pivot[1] - d * Math.sin(a) - lift * Math.cos(a)]
}
const HIT = (TREADLE.x - TREADLE.pivot[0] + (BR + 0.12) * Math.sin(TREADLE.up)) / Math.cos(TREADLE.up)
const LAND = onTreadle(HIT, TREADLE.up)
export const LETGO = CUE.strike - Math.sqrt((2 * (LAND[1] - PERCH[1])) / G)

/* ------------------------------------------------------------------ the lift of cups */

const ARC = (Math.PI / 2) * CUPS.r
const RISE = CUPS.foot - CUPS.top
export const LOOP = 2 * RISE + 2 * Math.PI * CUPS.r
/** A place on the chain, `s` along it from under the foot wheel, `reach` out from the wheels' middles: up the left side, over the top, down the right. */
export function onChain(s: number, reach: number): { p: Pt; a: number } {
  let d = ((s % LOOP) + LOOP) % LOOP
  const round = (y: number, a: number): { p: Pt; a: number } => ({ p: [CUPS.x + reach * Math.cos(a), y + reach * Math.sin(a)], a })
  if (d < ARC) return round(CUPS.foot, Math.PI / 2 + d / CUPS.r)
  d -= ARC
  if (d < RISE) return { p: [CUPS.x - reach, CUPS.foot - d], a: Math.PI }
  d -= RISE
  if (d < 2 * ARC) return round(CUPS.top, Math.PI + d / CUPS.r)
  d -= 2 * ARC
  if (d < RISE) return { p: [CUPS.x + reach, CUPS.top + d], a: 0 }
  d -= RISE
  return round(CUPS.foot, d / CUPS.r)
}
/** Where the ball goes out over the top, along the chain, and when. */
const OUT = ARC + RISE + ARC * 0.86
const TOSS = 0.36
export const TIPPED = CUE.thunder - TOSS
/** The lift's clutch goes in with the right hand; from there it runs with the shaft. */
const perTurn = OUT / (turns(TIPPED) - turns(CUE.right) - 0.12)
export function chain(t: number): number {
  const u = turns(t) - turns(CUE.right)
  if (u <= 0) return 0
  // A quarter of a turn to take up the slack.
  return perTurn * (u < 0.24 ? (u * u) / 0.48 : u - 0.12)
}

/* ------------------------------------------------------------------ the thunder run */

/** The sixteen accents of four bars: the thumb's, on the beat, and their echoes, a sixteenth after it. */
const beats = (from: number, off: number): number[] => {
  const out: number[] = []
  for (let b = from; b < from + 4; b++) for (let q = 0; q < 4; q++) out.push(struck(b, q + off, 'R'))
  return out
}
export interface Knock {
  t: number
  /** Which cord. */
  i: number
  /** Which trough. */
  run: number
  /** How hard: the note's velocity, 0 to 1. */
  hard: number
}
const vel = (t: number) => NOTES.filter((n) => Math.abs(n.t - t) < 0.012).reduce((m, n) => Math.max(m, n.v), 0) / 127
/** Loud in the first trough and soft in the other two; and again, loud in the second, soft in the third as far as the peg. */
const LOUD1 = beats(13, 0)
const SOFT1 = beats(17, 0.25)
const SOFT2 = beats(21, 0.25)
const LOUD2 = beats(91, 0)
const SOFT3 = beats(95, 0.25)
const TO_PEG = Array.from({ length: CORDS }, (_, i) => cordX(i)).filter((x) => x < PEG.x0).length
const over = (ts: number[], run: number): Knock[] => ts.map((t, k) => ({ t, i: run === 1 ? CORDS - 1 - k : k, run, hard: vel(t) }))
export const KNOCKS: readonly Knock[] = [
  ...over(LOUD1.slice(1, 15), 0),
  ...over(SOFT1.slice(0, 14), 1),
  ...over(SOFT2.slice(0, 14), 2),
  ...over(LOUD2.slice(1, 15), 1),
  ...over(SOFT3.slice(0, TO_PEG), 2),
]
/** When it fetches up at a trough's end, and which. */
export const STOPS: readonly { t: number; run: number }[] = [{ t: LOUD1[15], run: 0 }, { t: SOFT1[14], run: 1 }, { t: LOUD2[15], run: 1 }]
/** Along trough `run` from `x0` to `x1`, over each paddle on its note. */
function along(run: number, ks: readonly Knock[], t0: number, x0: number, t1: number, x1: number): (t: number) => Pt {
  const x = track([[t0, x0], ...ks.map((k): [number, number] => [k.t, cordX(k.i) + (run === 1 ? BR : -BR)]), [t1, x1]], true)
  return (t) => {
    const px = x(t)
    return [px, runY(run, px)]
  }
}

/* ------------------------------------------------------------------ the drum */

/** Which way up the drum the ball is, radians from the bottom toward the right; it goes round with it twice at the end. */
const OPEN = struck(35, 0, 'R')
export const INTO_DRUM = CUE.wind
export const INTO_DRUM2 = at(85)
const FLUNG = 0.55
const wobble = (t: number) => 0.09 * Math.sin(turns(t) * Math.PI * 2 * 1.5) + 0.05 * Math.sin(turns(t) * Math.PI * 2 * 4)
const up1 = track([
  [INTO_DRUM, -0.66], [INTO_DRUM + 0.55, 0.95], [INTO_DRUM + 1.2, 0.42], [at(27), 0.62], [at(29), 0.56], [at(31), 0.8], [at(32, 2), 0.72],
  [at(33), 0.95], [at(34), Math.PI * 2 + 0.9], [OPEN, Math.PI * 4],
])
const up2 = track([
  [INTO_DRUM2, -0.66], [INTO_DRUM2 + 0.5, 1.0], [INTO_DRUM2 + 1.1, 0.5], [at(87), 0.7], [at(88, 2), 0.66], [at(89, 2), 1.0], [CUE.thunder2 - FLUNG, Math.PI * 2 + 3.75],
  // It leaves at a run.
  [CUE.thunder2 - FLUNG + 0.3, Math.PI * 2 + 4.95],
])
/** The drum hangs on a spring; the ball's weight brings it down onto its driving belt. */
export const sag = (t: number): number => 0.26 * (settle2(t, INTO_DRUM, OPEN) + settle2(t, INTO_DRUM2, CUE.thunder2 - FLUNG))
function settle2(t: number, on: number, off: number): number {
  return smooth(t, on, on + 0.12) * (1 - smooth(t, off, off + 0.25)) + ring(t, on + 0.1, 0.35, 3, 6)
}
/** The drum's turns: with the shaft while the ball is in it, and running down when it has gone. */
const spells: [number, number][] = [[INTO_DRUM, OPEN], [INTO_DRUM2, CUE.thunder2 - FLUNG]]
export function drumTurns(t: number): number {
  let out = 0
  for (const [on, off] of spells) {
    if (t <= on) break
    const u = turns(Math.min(t, off)) - turns(on)
    out += u < 0.5 ? u * u : u - 0.25
    if (t > off) {
      const w = (turns(off) - turns(off - 0.05)) / 0.05
      out += w * 1.4 * (1 - Math.exp(-(t - off) / 1.4))
    }
  }
  return out
}
const drumRate = (t: number) => (drumTurns(t + 0.02) - drumTurns(t - 0.02)) / 0.04
export const DRUM_OUT = [OPEN, CUE.thunder2 - FLUNG] as const

/* ------------------------------------------------------------------ the fall, and the steps */

/** Every note of the long fall after its first: a flap each. */
export const FLAP_HITS: readonly number[] = notes(35, 37, (n) => n.h === 'R').map((n) => n.t).slice(1)
const octaves = (bar: number): number[] => {
  const out: number[] = []
  for (let k = 0; k < 15; k++) out.push(struck(bar + Math.floor(k / 4), k % 4, 'L'))
  return out
}
/** The left hand's octaves: nine down the steps, one into the rocker, and five that it rocks to. */
export const STEP_HITS: readonly number[][] = [octaves(37), octaves(115)]

/** The rocker's lean at `t`: to and fro on the last octaves, then over to let the ball go. */
export function lean(t: number): number {
  let a = 0
  STEP_HITS.forEach((o, pass) => {
    const go = pass === 0 ? CUE.largo : CUE.coda
    if (t < o[9] || t > go + 4) return
    // It is knocked over by the ball's landing, and goes on with it.
    if (t < go) a = rocking(o, t) * 0.28 * smooth(t, o[9], o[9] + 0.22)
    else a = -0.42 * (settle(t - go) - smooth(t, go + 1.4, go + 2.6))
  })
  return a
}
const settle = (u: number) => (u <= 0 ? 0 : 1 - Math.exp(-5 * u) * Math.cos(u * 9))
/** Where the ball is in the rocker, -1 to 1, at the far side on every octave. */
function rocking(o: readonly number[], t: number): number {
  const size = [0.72, -0.95, 0.9, -0.8, 0.66, -0.5]
  for (let i = 0; i < 5; i++) {
    const a = o[9 + i]
    const b = o[10 + i]
    if (t < b) return lerp(size[i], size[i + 1], (1 - Math.cos(Math.PI * clamp((t - a) / (b - a)))) / 2)
  }
  const u = t - o[14]
  return size[5] * Math.cos(u * 6.6) * Math.exp(-1.9 * u)
}
/** The ball in the rocker. */
const inDish = (o: readonly number[]) => (t: number): Pt => {
  const a = rocking(o, t) * 0.5
  return [DISH.x + (DISH.r - BR) * Math.sin(a), DISH.y - (DISH.r - BR) * (1 - Math.cos(a))]
}

/* ------------------------------------------------------------------ the lift in the middle */

export const SUNK = at(124)
/** The cradle's height: up with the song to be the moon, over the top of the stage at the last of it, down out of sight in the storm, and up again to be the sun. */
export const heavenY = track([
  [CUE.song + 1.3, HEAVEN.foot], [at(44), 10.6], [at(45), 3.6], [at(46), -4.4], [at(47), -7.4], [at(49), -10.6], [CUE.stars, -12.1], [CUE.turn, -12.6], [CUE.last, -12.8], [at(79), -14.2], [at(81), -16.2],
  [at(82), -18.6], [at(82, 2.6), HEAVEN.top], [at(84), HEAVEN.top], [at(98), HEAVEN.foot],
  [SUNK + 1.0, HEAVEN.foot], [CUE.sun - 0.15, -5.6], [at(130), -7.0], [at(131), -8.4], [at(132), -9.9], [at(133), -10.7], [at(135), -11.6], [CUE.chords, -12.0],
])
/** How far over it is tipped, to the right: to take the ball in, and to let it out. */
export function cradleTip(t: number): number {
  const take = (on: number) => glide(t, on - 3.5, on - 1.4) * (1 - glide(t, on + 0.05, on + 1.5))
  const pour = glide(t, CUE.presto - 0.95, CUE.presto - 0.2) * (1 - glide(t, CUE.presto + 0.3, CUE.presto + 2))
  return CRADLE_TIP * Math.max(take(CUE.song), pour, take(SUNK))
}
const CRADLE_TIP = 1.14
const riding = (t: number): Pt => inCradle([HEAVEN.x, heavenY(t)], cradleTip(t))

/* ------------------------------------------------------------------ all of it */

/** It stops on the board that the peg holds. */
export const AT_PEG = SOFT3[TO_PEG]
export const PEG_OUT = CUE.ship - Math.sqrt((2 * 16.9) / G)
/** The hops from wave to wave: each on a crest of the third row, where the cranks have it on that note. */
export const TOSSES: readonly { t: number; p: Pt }[] = [
  { t: struck(113, 2, 'R'), p: [10.6, -5.6] },
  { t: struck(114, 0, 'R'), p: [12.6, -4.4] },
  { t: struck(114, 2, 'R'), p: [15.0, -5.7] },
]

/** The steps are on springs: each throws the ball up and out, over its own nosing, to come down on the next. */
const SPRUNG = 66
function downSteps(r: Route, o: readonly number[]): void {
  for (let k = 1; k < STEPS; k++) r.fly(o[k], stepAt(k), SPRUNG)
  r.fly(o[9], inDish(o)(o[9]), SPRUNG)
}

export function route(duration: number): BallPath {
  const r = new Route(PERCH, 0)
  r.rest(LETGO).fly(CUE.strike, LAND)
  // On the board, and off its low end into the boot of the lift, where a cup is waiting.
  const off = CUE.strike + 1.55
  const d = (t: number) => HIT - (HIT + 0.05) * clamp((t - CUE.strike - 0.35) / (off - CUE.strike - 0.35)) ** 1.8
  r.ride(off, (t) => onTreadle(d(t), treadleAngle(t)), 'roll')
  const boot = onChain(0, CUPS.reach).p
  r.roll(off + 0.75, [[-22.2, 13.65], [-22.8, 14.05], boot], 2.6, 0.2).rest(CUE.right)
  r.ride(TIPPED, (t) => onChain(chain(t), CUPS.reach).p)
  // The thunder.
  const [first, soft1, soft2, again, soft3] = [KNOCKS.slice(0, 14), KNOCKS.slice(14, 28), KNOCKS.slice(28, 42), KNOCKS.slice(42, 56), KNOCKS.slice(56)]
  r.fly(CUE.thunder, RUN[0].from)
  r.ride(LOUD1[15], along(0, first, CUE.thunder, RUN[0].from[0], LOUD1[15], RUN[0].to[0]), 'roll')
  r.fly(struck(16, 3.75, 'R'), RUN[1].from)
  r.ride(SOFT1[14], along(1, soft1, r.now, RUN[1].from[0], SOFT1[14], RUN[1].to[0]), 'roll')
  r.fly(SOFT1[15], RUN[2].from)
  r.ride(SOFT2[15], along(2, soft2, r.now, RUN[2].from[0], SOFT2[15], RUN[2].to[0]), 'roll')
  r.fly(INTO_DRUM, inDrum(-0.66))
  // The wind.
  const spinning = (t: number) => (-drumRate(t) * Math.PI * 2 * 3.55) / BR
  r.ride(OPEN, (t) => inDrum(up1(t) + wobble(t) * smooth(t, INTO_DRUM + 0.6, INTO_DRUM + 2) * (1 - smooth(t, at(32), at(33))), sag(t) * smooth(t, INTO_DRUM, INTO_DRUM + 0.1)), spinning)
  // The long fall, and the steps.
  FLAP_HITS.forEach((t, i) => r.fly(t, flapAt(i)))
  r.fly(STEP_HITS[0][0], stepAt(0))
  downSteps(r, STEP_HITS[0])
  r.ride(CUE.largo + 0.12, inDish(STEP_HITS[0]), 'roll')
  // Along under the stage to the cradle, and up to be the moon.
  r.roll(CUE.song, [[DISH.x - 0.62, DISH.y + 0.02], GUTTER.from, GUTTER.to, inCradle([HEAVEN.x, HEAVEN.foot], CRADLE_TIP)], 0.4, 1.6)
  r.ride(CUE.presto - 0.28, riding)
  // Into the loft again.
  r.fly(CUE.presto, [2.3, runY(2, 2.3)])
  r.ride(INTO_DRUM2 - 0.36, along(2, [], CUE.presto, 2.3, INTO_DRUM2 - 0.36, RUN[2].to[0]), 'roll')
  r.fly(INTO_DRUM2, inDrum(-0.66))
  r.ride(CUE.thunder2 - FLUNG, (t) => inDrum(up2(t) + wobble(t) * smooth(t, INTO_DRUM2 + 0.6, INTO_DRUM2 + 1.6) * (1 - smooth(t, at(89), at(89, 2))), sag(t) * smooth(t, INTO_DRUM2, INTO_DRUM2 + 0.1)), spinning)
  r.fly(CUE.thunder2, RUN[1].from, 20)
  r.ride(LOUD2[15], along(1, again, CUE.thunder2, RUN[1].from[0], LOUD2[15], RUN[1].to[0]), 'roll')
  r.fly(struck(94, 3.75, 'R'), RUN[2].from)
  r.ride(AT_PEG, along(2, soft3, r.now, RUN[2].from[0], AT_PEG, PEG.x), 'roll')
  r.rest(PEG_OUT)
  // Through the floor of the loft, and onto the ship.
  r.fly(CUE.ship, onDeck(CUE.ship))
  r.ride(CUE.overboard, (t) => onDeck(t), 'roll')
  for (const w of TOSSES) r.fly(w.t, w.p)
  r.fly(STEP_HITS[1][0], stepAt(0))
  downSteps(r, STEP_HITS[1])
  r.ride(CUE.coda + 0.12, inDish(STEP_HITS[1]), 'roll')
  r.roll(SUNK, [[DISH.x - 0.62, DISH.y + 0.02], GUTTER.from, GUTTER.to, inCradle([HEAVEN.x, HEAVEN.foot], CRADLE_TIP)], 0.4, 1.6)
  r.ride(duration, riding)
  return r.build(duration)
}

/** The peg's notes: what works it loose. */
export const PEG_HITS: readonly number[] = [...SOFT3.slice(TO_PEG + 1), ...beats(99, 0.25)].filter((t) => t < PEG_OUT)
