import type p5 from 'p5'
import { outline, solid } from '../../../../../../../../src/core/draw'
import { clamp, easeInOutSine, easeInQuad, easeOutCubic } from '../../../../../../../../src/core/ease'
import { FLOOR, R, mixHex, type Lane, type Pt } from '../../../../../parts'
import type { ShowBall } from '../../../../../show'
import { alpha, box, carried, frame, hash, knock, part, route, smooth, type Ctx, type PartShot } from '../kit'
import { ACT1_END, ACT2, beat, LAST } from '../music'
import { G_EARTH } from '../physics'
import { drawLander, FALL_NOTES, LANDER_X, SHELF_TOP, stayRow } from '../earth/house'
import { drawWatch, WATCH_ON_SHELF } from '../earth/watch'
import { BALL, DARK, DUST, FARM, MURPH_SMALL, MURPH_YOUNG, VOID } from '../worlds'
import { drawRoom, IN_BED, nightOver, overRoom, ROOM_CELLS, ROOM_HOLD, WAKE } from '../act2/replica'
import { BED_REST } from '../act2/station'
import { drawDisk, type Ripple } from './disk'
import { drawRangerShip, MILLER_HANDOFF, RANGER_ANCHOR, RANGER_FEET, RANGER_SCALE, rangerHood } from './miller'

/**
 * Gargantua, the tesseract, and home.
 *
 * The black hole is the one that hung small in Miller's sky, and it swells
 * as the ball rises at it. The Ranger that stood on Miller's water lifts off
 * (178), catches TARS up under its tail as it skims the wave (179½), draws
 * away toward the hole as it climbs, and comes round with a claw on a tether
 * and takes the ball on 181, as the clamp on its back shuts on TARS: one ship
 * all the way (the hangar's Ranger, drawn by `drawRangerShip` in miller.ts),
 * so there is never a second Ranger in the frame. The clamp springs open on
 * 182 and TARS goes in first (183½). Then the slingshot,
 * two turns round the hole, spiralling in and faster as it goes: down through
 * the disk on 183, under it and round behind the dark's limb on 184 (the
 * ball's light wraps the rim),
 * up through the disk on 185 while the camera stands back for the whole of
 * it, the dark and the light bent round it; over the top close in on 186, the
 * upper arch filling the frame; down through the disk on 186½, behind on 187, up through
 * the disk on the loudest eighth (187½) with the engine lit, and over the
 * top it opens the claw on the downbeat (188) and burns away. The ball falls
 * out across the dark and past the disk's near blade, slows, and stops in the
 * black under it on 189; the dark opens round it.
 *
 * The dark opens and he is a ghost, in a lattice of rooms going on every
 * way, each a shaft running back in time, and each hers at another hour, two
 * flat tones of its light; and he goes looking. Out of its depth rooms come at him and go round
 * him, each Murph's bookcase from behind at another time and another way up:
 * on its side in moonlight after the books have gone (190), upside down in
 * the sepia of years before, on the last hit (191). Then Murph's own comes
 * up out of the depth, slowly, upright and lamplit, and he is behind its
 * model lander on 193; it tips away from us into the room, and he goes along
 * behind the row and pushes the ten books off, one after another, in the
 * opening's order and its rhythm run three and a half times as fast: S-T-A-Y,
 * from this side. As they go, through the gaps: Murph, in her bed across the
 * room at dawn, as the opening has her. The first book wakes her with a
 * start, and she watches the rest go. At the row's end he touches Cooper's
 * watch, with her beyond it, and its second hand, still until then, starts
 * to tick its Morse.
 *
 * Then the frame draws back until her lit room is one among all of the hours,
 * and holds. The tesseract lets him go: the back of the case falls away above
 * him and he falls back, slowly, out of the lattice, gold threads streaming
 * up past him and away into the dark; he drifts on through the black toward a small
 * warm light, and the light opens round him into a room: Murph's room,
 * rebuilt as the museum on Cooper Station, at night, and he settles down into
 * the pillow of the bed under its window. He wakes a ball again, the quilt
 * slides, and the room holds, dim, until the station's lights come up on
 * Act II (`act2/replica.ts` draws the room, both sides of the cut).
 *
 * The part's frame: the ball comes off the wave's lip at (-0.5, 0). Miller's
 * Gargantua stands at C in this frame; ours is drawn on it, concentric.
 */

const TAU = Math.PI * 2

/* ------------------------------------------------------------------ the clock (show seconds) */

const CATCH = beat(181)
/** TARS lets go of the Ranger's back. */
const LATCH = beat(182)
/** Down through the disk on the right. */
const NODE_A = beat(183)
/** TARS is gone. */
const SWALLOW = beat(183.5)
/** Behind the dark: the ball's light wraps the rim. */
const BEHIND = beat(184)
/** Up through the disk on the left. */
const NODE_B = beat(185)
/** Over the top again, close in: the lensed halo fills the frame. */
const CREST = beat(186)
/** The second turn, twice as fast: down through the disk, behind the dark. */
const NODE_A2 = beat(186.5)
const BEHIND2 = beat(187)
/** Up through the disk on the left, close in, the engine lit: the loudest eighth. */
const NODE_B2 = beat(187.5)
const RELEASE = beat(188)
/** Where the ball goes through the disk: when, and how hard it rings. */
const NODES: [number, number][] = [
  [NODE_A, 0.7],
  [NODE_B, 0.75],
  [NODE_A2, 0.85],
  [NODE_B2, 1],
]
/** At the centre; the dark opens. */
const HORIZON = beat(189)
/**
 * He does not land on Murph's case: he goes looking for it, into the
 * tesseract's depth. Two other rooms come at him out of it and go past round
 * him, the same case at other times and other ways up: the first, on its
 * side in moonlight after the books have gone, on 190; the second, upside
 * down in the sepia of years before, on the last hit (191), its frame
 * ringing. Then Murph's comes up out of the depth, slowing as it comes,
 * upright and lamplit, and he is behind its lander on 193, and it goes.
 * (The lander was on 191 until the dive was given twice the time: the last
 * hit is the room he goes through now, and the lander keeps an eighth of the
 * comb in the decay.)
 */
const PASS_A = beat(190)
const PASS_B = LAST
const LAND = beat(193)
/**
 * Then the ten books, in the opening's order and its Morse run about three
 * and a half times as fast: the first a quarter second after the lander, the
 * last 1.44 s after it. Only the lander is on a strike; the books keep the Morse.
 */
const FIRST_BOOK = LAND + 0.26
const SQUEEZE = (FALL_NOTES.books[FALL_NOTES.books.length - 1] - FALL_NOTES.books[0]) / (LAND + 1.441 - FIRST_BOOK)
const PUSHES = FALL_NOTES.books.map((n) => FIRST_BOOK + (n - FALL_NOTES.books[0]) / SQUEEZE)
/** The last book goes, and he goes back along the row to Cooper's watch at its end. */
const LAST_BOOK = PUSHES[PUSHES.length - 1]
const TO_WATCH = LAST_BOOK + 0.12
const AT_WATCH = LAST_BOOK + 0.5
/** He touches the watch, on an eighth: until then its second hand is still at 45; from then it ticks the message. */
const TOUCH = beat(196.5)
/** The grand pull-back from the watch, once its hand has started, out to the rooms going on every way; and there it holds. */
const PULL0 = TOUCH + 0.3
const PULL1 = PULL0 + 0.83
/** Then it lets him go: the bridge, the fall back through it and the dark into the bed (IN_BED), and the wake (WAKE). */
const CLOSE = PULL1 + 0.5
/** The warm light he drifts toward, and the room opening out of it round him. */
const GLOW_ON = CLOSE + 0.42
const OPEN0 = CLOSE + 0.8

/** From the claw to the stop in the dark: nothing trails him through it (`LiftoffShow.trailOff`). */
export const SLINGSHOT: readonly [number, number] = [CATCH, HORIZON + 0.4]

/** The strikes, on the music. */
export const GARGANTUA_HITS = [CATCH, LATCH, NODE_A, SWALLOW, BEHIND, NODE_B, CREST, NODE_A2, BEHIND2, NODE_B2, RELEASE, HORIZON, PASS_A, PASS_B, LAND, TOUCH]

/* ------------------------------------------------------------------ the hole */

/** Gargantua, just up and on from the lip: small, as it hangs in Miller's sky, until the Ranger takes the ball in. */
const C: Pt = [0.95, -0.85]
/** The dark's radius: as Miller draws it far off, and as big as it gets. */
const S0 = 0.3
const S1 = 1.7
/** The disk's tilt. */
const TILT = -0.1

/** How big the dark is (cells) at `T`: Miller's size until the catch, then it swells as the ball is carried in. */
const sizeAt = (T: number): number => S0 + (S1 - S0) * easeInOutSine(clamp((T - (CATCH - 0.2)) / (beat(184.5) - CATCH + 0.2)))

const rot = (x: number, y: number, a = TILT): Pt => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
/** A point of the hole's own plane (units of its dark), on the stage at `T`. */
const onStage = (v: Pt, T: number): Pt => {
  const s = sizeAt(T)
  const [x, y] = rot(v[0] * s, v[1] * s)
  return [C[0] + x, C[1] + y]
}

/* ------------------------------------------------------------------ the swing */

/**
 * The claw's path round the hole, in the hole's units: an inclined orbit,
 * seen so its near half is the top of the ellipse, its far half the bottom
 * (behind the dark), and it passes through the disk's plane on the right and
 * the left. Clockwise on the screen, spiralling in.
 */
const QT = 0.5
/** Deep enough that he comes out below the disk's near side and is seen the whole way under, but for the punch through it. */
const QB = 0.54
const squash = (th: number) => QB + (QT - QB) * (1 + Math.sin(th)) / 2
const TH_CATCH = Math.PI - 0.3
const TH_REL = -3.5 * Math.PI
/** Spiralling in over the two turns, from well out to just clear of the dark. */
const R_SLOPE = 1.3 / (TH_CATCH - TH_REL)
const rOrbit = (th: number) => 2.6 - R_SLOPE * (TH_CATCH - th)
const orbitPt = (r: number, th: number): Pt => [r * Math.cos(th), -r * Math.sin(th) * squash(th)]

/** Monotone cubic through knots: the claw's angle against time. */
function pchip(xs: number[], ys: number[]): { at: (x: number) => number; slope: (x: number) => number } {
  const n = xs.length
  const h: number[] = []
  const d: number[] = []
  for (let i = 0; i < n - 1; i++) {
    h.push(xs[i + 1] - xs[i])
    d.push((ys[i + 1] - ys[i]) / h[i])
  }
  const m: number[] = new Array(n).fill(0)
  m[0] = d[0]
  m[n - 1] = d[n - 2]
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0
    else {
      const w1 = 2 * h[i] + h[i - 1]
      const w2 = h[i] + 2 * h[i - 1]
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    }
  }
  const seg = (x: number) => {
    let i = 0
    while (i < n - 2 && x > xs[i + 1]) i++
    return i
  }
  return {
    at(x) {
      if (x <= xs[0]) return ys[0] + m[0] * (x - xs[0])
      if (x >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (x - xs[n - 1])
      const i = seg(x)
      const u = (x - xs[i]) / h[i]
      const h00 = 2 * u ** 3 - 3 * u * u + 1
      const h10 = u ** 3 - 2 * u * u + u
      const h01 = -2 * u ** 3 + 3 * u * u
      const h11 = u ** 3 - u * u
      return h00 * ys[i] + h10 * h[i] * m[i] + h01 * ys[i + 1] + h11 * h[i] * m[i + 1]
    },
    slope(x) {
      const e = 1e-4
      return (this.at(x + e) - this.at(x - e)) / (2 * e)
    },
  }
}

const theta = pchip(
  [CATCH, LATCH, NODE_A, BEHIND, NODE_B, CREST, NODE_A2, BEHIND2, NODE_B2, RELEASE],
  [TH_CATCH, Math.PI / 2, 0, -Math.PI / 2, -Math.PI, -1.5 * Math.PI, -2 * Math.PI, -2.5 * Math.PI, -3 * Math.PI, TH_REL],
)

/**
 * Let go over the top, he goes on over the edge and in: out across the dark at the claw's own speed, down past the
 * near side of the disk, slower and slower, and he stops in the empty dark beneath it, the far end of time. The path
 * is in the hole's own plane; he covers it by its length, so that he leaves the claw at its speed and arrives at none.
 */
const DRAIN = HORIZON - RELEASE
const IN: Pt[] = (() => {
  const from = orbitPt(rOrbit(TH_REL), TH_REL)
  return [from, [0.98, from[1] + 0.04], [1.02, 0.68], [0.16, 0.6]]
})()
const inAt = (u: number): Pt => {
  const v = 1 - u
  const w = [v * v * v, 3 * u * v * v, 3 * u * u * v, u * u * u]
  return [IN.reduce((sum, q, i) => sum + q[0] * w[i], 0), IN.reduce((sum, q, i) => sum + q[1] * w[i], 0)]
}
const IN_LEN = Array.from({ length: 65 }, () => 0)
for (let i = 1; i <= 64; i++) {
  const [a, b] = [inAt((i - 1) / 64), inAt(i / 64)]
  IN_LEN[i] = IN_LEN[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])
}
/** How sharply he slows: what makes his first speed the claw's. */
const IN_SLOW = Math.max(1.2, (rOrbit(TH_REL) * -theta.slope(RELEASE - 1e-3) * DRAIN) / IN_LEN[64])
function fallIn(T: number): Pt {
  const s = IN_LEN[64] * (1 - (1 - clamp((T - RELEASE) / DRAIN)) ** IN_SLOW)
  let i = 1
  while (i < 64 && IN_LEN[i] < s) i++
  return inAt((i - 1 + (s - IN_LEN[i - 1]) / (IN_LEN[i] - IN_LEN[i - 1] || 1)) / 64)
}

/** Where the ball freezes: in the dark, where it falls from into the lattice. */
const F: Pt = onStage(IN[3], HORIZON)

/** The ball as the swing has it (claw included), on the stage, and whether it is on the far side. */
function swingAt(T: number): { p: Pt; behind: boolean } {
  if (T <= RELEASE) {
    const th = theta.at(T)
    return { p: onStage(orbitPt(rOrbit(th), th), T), behind: Math.sin(th) < -1e-6 && T >= CATCH }
  }
  return { p: onStage(fallIn(T), T), behind: false }
}

const vel = (fn: (T: number) => Pt, T: number): Pt => {
  const e = 1e-3
  const a = fn(T - e)
  const b = fn(T + e)
  return [(b[0] - a[0]) / (2 * e), (b[1] - a[1]) / (2 * e)]
}
const swingPt = (T: number): Pt => swingAt(T).p

/** The flight off the lip to the claw: the lip's own speed out, the claw's in. */
const E: Pt = [-0.5, 0]
/** How the wave lets it go (cells a second), as Miller's ride ends. */
const V_LIP: Pt = [0.96, -2.02]
function hermite(p0: Pt, v0: Pt, p1: Pt, v1: Pt, D: number, u: number): Pt {
  const h00 = 2 * u ** 3 - 3 * u * u + 1
  const h10 = u ** 3 - 2 * u * u + u
  const h01 = -2 * u ** 3 + 3 * u * u
  const h11 = u ** 3 - u * u
  return [h00 * p0[0] + h10 * D * v0[0] + h01 * p1[0] + h11 * D * v1[0], h00 * p0[1] + h10 * D * v0[1] + h01 * p1[1] + h11 * D * v1[1]]
}

/* ------------------------------------------------------------------ the Ranger */

const TETHER = 0.52
/**
 * The Ranger is Miller's: it sits on the water in Miller's part until it
 * lifts (178), and from then this part draws it, the same hull at the same
 * size, skimming the wave to catch TARS up (179½), and climbing away toward
 * the hole, smaller as it goes, to catch the ball on 181.
 */
const MILLER_END = MILLER_HANDOFF.exitEnd()
const fromMiller = (q: Pt): Pt => [q[0] - MILLER_END[0] - 0.5, q[1] - MILLER_END[1]]
const LIFT = MILLER_HANDOFF.lift
const PICK = MILLER_HANDOFF.picked
const LANDED = fromMiller(MILLER_HANDOFF.ranger)
const tarsOnWave = (T: number): Pt => fromMiller(MILLER_HANDOFF.tars(T))
/** The Ranger's size: Miller's on the water, a third of it by the catch, out toward the hole. */
const shipScale = (T: number): number => (T <= LIFT ? 1 : T >= CATCH ? 0.32 : 1 - 0.68 * easeInOutSine((T - LIFT) / (CATCH - LIFT)))
/** How far TARS's back is from the Ranger's belly line, at its size. */
const backOff = (T: number): number => 0.53 * shipScale(T)
function approachAt(T: number): Pt {
  const s1 = shipAt(CATCH)
  const v1 = vel((u) => shipAt(Math.max(u, CATCH)), CATCH + 0.002)
  // Where it has to be for TARS, on the wave, to be on its back.
  const hub = tarsOnWave(PICK)
  const dx = hub[0] - C[0]
  const dy = hub[1] - C[1]
  const d = Math.hypot(dx, dy) || 1
  const pick: Pt = [hub[0] - (dx / d) * backOff(PICK), hub[1] - (dy / d) * backOff(PICK)]
  const vPick: Pt = [(s1[0] - LANDED[0]) / (CATCH - LIFT) * 1.15, (s1[1] - LANDED[1]) / (CATCH - LIFT) * 0.6]
  if (T < PICK) return hermite(LANDED, [0.8, -2.2], pick, vPick, PICK - LIFT, clamp((T - LIFT) / (PICK - LIFT)))
  return hermite(pick, vPick, s1, v1, CATCH - PICK, clamp((T - PICK) / (CATCH - PICK)))
}

function shipAt(T: number): Pt {
  if (T < CATCH) return T <= LIFT ? LANDED : approachAt(T)
  if (T <= RELEASE) {
    const b = swingPt(T)
    const dx = b[0] - C[0]
    const dy = b[1] - C[1]
    const d = Math.hypot(dx, dy) || 1
    return [b[0] + (TETHER * dx) / d, b[1] + (TETHER * dy) / d]
  }
  const s = shipAt(RELEASE)
  const v = vel((u) => shipAt(Math.min(u, RELEASE)), RELEASE - 0.002)
  const sp = Math.hypot(v[0], v[1]) || 1
  const tau = T - RELEASE
  const go = sp * tau + 2.8 * tau * tau
  return [s[0] + (v[0] / sp) * go, s[1] + (v[1] / sp) * go]
}

/* ------------------------------------------------------------------ inside */

/** The top board's line, and the ghost on it: straight down from where the ball stopped. */
const Y_BALL = F[1] + 1.55
const SURF = Y_BALL + R
const ROW = stayRow()
/** The ghost behind the lander, a little right of and below where it stopped: he comes down onto the board there on 191. */
const P_L: Pt = [F[0] + 0.35, Y_BALL]
/** The case seen from behind, mirrored (x here = BK.x - x there), with the lander's back at P_L. */
const BK: Pt = [P_L[0] + LANDER_X, SURF - SHELF_TOP]
const back = (x: number): number => BK[0] - x
/** Behind the last book; and beside Cooper's watch at the row's end (its left end from the front; here, mirrored, the right). */
const LAST_AT: Pt = [back(ROW[ROW.length - 1].x), Y_BALL]
/** The one point the tesseract's depths all go toward: just over the top board behind the lander. */
const VP: Pt = [P_L[0], SURF - 0.2]
const WATCH_X = back(WATCH_ON_SHELF[0])
/** Against the watch's case: where he touches it, and stays. */
const BY_WATCH: Pt = [back(WATCH_ON_SHELF[0] + 0.21), Y_BALL]
/** Where he stops short of it, a moment, before he reaches out. */
const SHORT_OF_WATCH: Pt = [back(WATCH_ON_SHELF[0] + 0.33), Y_BALL]
/**
 * The bed, in this part's frame: a long way below where the last book went,
 * the fall out of the tesseract. The next part (the replica) is placed so
 * its entry is the ball there, so our exit is half a cell on.
 */
const IN_PILLOW: Pt = [BY_WATCH[0] + 0.25, BY_WATCH[1] + 3.6]
/**
 * The fall, `u` 0..1 of it: gathering from rest behind the row, fastest a
 * third of the way, then a long slow drift that settles into the pillow at
 * no speed at all; a little way sideways, and a slow sway as it floats.
 */
function fallAt(u: number): Pt {
  const v = clamp(u)
  const s = 6 * v * v - 8 * v * v * v + 3 * v ** 4
  const x0 = BY_WATCH[0]
  return [x0 + (IN_PILLOW[0] - x0) * v * v * (3 - 2 * v) + 0.07 * Math.sin(Math.PI * v) * Math.sin(Math.PI * v * 1.5), BY_WATCH[1] + (IN_PILLOW[1] - BY_WATCH[1]) * s]
}
const EXIT: Pt = [IN_PILLOW[0] + 0.5, IN_PILLOW[1]]
/** A point of Act I's house (the replica's) in this frame. */
const roomPt = (h: Pt): Pt => [IN_PILLOW[0] + h[0] - BED_REST[0], IN_PILLOW[1] + h[1] - BED_REST[1]]
/** Where he rests at the end of Act I, and Act II begins: in the bed, in Act I's house cells (`act2/station.ts`). */
export const WAKE_REST: Pt = BED_REST
/** The same, in the bookcase's own cells (the shelf part's frame, the house's plus 2 down): the name the checks know. */
export const GHOST_ON_SHELF = (): Pt => [BED_REST[0], BED_REST[1] + 2]

/**
 * Along the back of the row: one glide, faster and slower, that has him
 * behind each book on its push, so the flurry reads as one sweep.
 */
const sweep = pchip([LAND, ...PUSHES, TO_WATCH], [P_L[0], ...ROW.map((b) => back(b.x)), LAST_AT[0] + 0.015])

/**
 * How many rooms deep Murph's still is, as he goes through the tesseract to
 * it: gathering out of the stop, through the two between, and slowing the
 * whole way as Murph's comes up round him, there on 193. Each room is drawn at its depth past this one (`depthScale`).
 */
const DIVE0 = 3.4
const DIVE = pchip([HORIZON - 0.3, HORIZON, PASS_A, PASS_B, LAND, LAND + 0.4], [DIVE0, DIVE0, 2, 1, 0, 0])
const diveAt = (T: number): number => (T <= HORIZON ? DIVE0 : T >= LAND ? 0 : DIVE.at(T))
const depthScale = (rel: number): number => 1 / (1 + 0.75 * Math.max(-1.2, rel))
/**
 * His way there: out of the stop, down a little and left as the first room
 * goes round him, right as the second does, and down onto the board behind
 * the lander, arriving as it goes.
 */
const approachX = pchip([HORIZON - 0.3, HORIZON, PASS_A, PASS_B, LAND, LAND + 0.3], [F[0], F[0], F[0] - 0.14, F[0] + 0.16, P_L[0], sweep.at(LAND + 0.3)])
const approachY = pchip([HORIZON - 0.3, HORIZON, PASS_A, PASS_B, LAND, LAND + 0.3], [F[1], F[1], F[1] + 0.42, F[1] + 1.0, P_L[1], P_L[1]])

/** The ghost's lean into each push, as a change in its size: smaller as it goes away from us, into the lander and each book. */
function shoveAt(T: number): number {
  let v = 0
  for (const at of [LAND, ...PUSHES]) v -= 0.07 * leanPulse(T - at)
  v -= 0.05 * leanPulse(T - TOUCH)
  return v
}
const leanPulse = (s: number): number => (s < -0.04 || s > 0.2 ? 0 : s < 0 ? smooth(s, -0.04, 0) : Math.exp(-s / 0.06))

/* ------------------------------------------------------------------ the part */

interface GargState {
  begin: number
  lane: Lane
}

export const gargantua = part<GargState>(
  {
    name: 'gargantua',
    flight: true,
    dynamic: true,
    draw: (p, s, c) => drawAll(p, s, c),
    over: (p, s, c) => drawOver(p, s, c),
  },
  (slot) => {
    const at = (T: number) => T - slot.begin
    const flight = (u: number): Pt => {
      const T = u + slot.begin
      const D = CATCH - slot.begin
      return hermite(E, V_LIP, swingPt(CATCH), [vel(swingPt, CATCH + 0.002)[0] * 0.55, vel(swingPt, CATCH + 0.002)[1] * 0.55], D, clamp((T - slot.begin) / D))
    }
    const swing = (u: number): Pt => swingPt(u + slot.begin)
    const segs = [
      ...carried(flight, 0, at(CATCH), 16),
      ...carried(swing, at(CATCH), at(RELEASE), 280),
      ...carried(swing, at(RELEASE), at(HORIZON), 36),
      // Out of the centre and through the tesseract's rooms to Murph's, onto the top board behind the lander: it goes on 191.
      ...carried((u) => [approachX.at(u + slot.begin), approachY.at(u + slot.begin)], at(HORIZON), at(LAND), 120),
      // Along the back of the row, the books going one after another.
      ...carried((u) => [sweep.at(u + slot.begin), Y_BALL], at(LAND), at(TO_WATCH), 240),
      // Back along the empty row to the watch; a moment short of it; then in against its case on the eighth, and there
      // while its hand ticks and the rooms open out round it.
      ...route([
        { at: at(TO_WATCH), p: [LAST_AT[0] + 0.015, Y_BALL] },
        { at: at(AT_WATCH), p: SHORT_OF_WATCH, ease: 'inout' },
        { at: at(TOUCH - 0.13), p: SHORT_OF_WATCH },
        { at: at(TOUCH), p: BY_WATCH, ease: 'in' },
        { at: at(CLOSE), p: BY_WATCH },
      ]),
      // The tesseract lets him go: back and down through it, through the dark, and into the pillow.
      ...carried((u) => fallAt((u + slot.begin - CLOSE) / (IN_BED - CLOSE)), at(CLOSE), at(IN_BED), 160),
      ...route([
        { at: at(IN_BED), p: IN_PILLOW },
        // He wakes: a stir, this way and that, and still.
        { at: at(WAKE), p: IN_PILLOW },
        { at: at(WAKE) + 0.2, p: [IN_PILLOW[0] - 0.03, IN_PILLOW[1]], ease: 'inout' },
        { at: at(WAKE) + 0.45, p: [IN_PILLOW[0] + 0.012, IN_PILLOW[1]], ease: 'inout' },
        { at: at(WAKE) + 0.65, p: IN_PILLOW, ease: 'inout' },
        { at: slot.end - slot.begin, p: IN_PILLOW },
      ]),
    ]
    const lane: Lane = { segs, fire: at(CATCH) }
    const riders = (t: number, hero: ShowBall): ShowBall[] | null => {
      // Near the centre it is drawn out toward it, and stays so, stopped, until the dark opens.
      const pull = smooth(t, RELEASE + 0.25, HORIZON) * (1 - smooth(t, HORIZON + 0.05, HORIZON + 0.4))
      if (pull > 0) {
        const angle = Math.atan2(C[1] - hero.y, C[0] - hero.x)
        return [{ ...hero, stretch: 1 + 0.55 * pull, angle, scale: (hero.scale ?? 1) * (1 - 0.18 * pull), rim: inkOver(VOID.ink, [hero.x, hero.y], t) }]
      }
      if (t > CATCH - 0.3 && t < HORIZON) return [{ ...hero, rim: inkOver(VOID.ink, [hero.x, hero.y], t) }]
      // In the room he wears the room's ink, as the room does, from the moment he comes down into the pillow. In the
      // dark's bone ink, under the room's night, he had read as a ghost for the whole wake, and then his outline and
      // mark turned dark all at once on the cut to Act II.
      const home = smooth(t, IN_BED - 0.25, IN_BED + 0.1)
      if (home > 0) return [{ ...hero, rim: mixHex(VOID.ink, FARM.ink, home) }]
      // Each push is a lean away from us, into the lander and each book.
      const lean = shoveAt(t)
      // Against the lamplit room his bone rim was lost, pale on pale: he takes the room's ink while he is before it.
      const before = 0.72 * smooth(t, PASS_B + 0.3, LAND - 0.4) * (1 - smooth(t, CLOSE, CLOSE + 0.3))
      if (Math.abs(lean) < 0.002 && before <= 0) return null
      return [{ ...hero, scale: (hero.scale ?? 1) * (1 + lean), ...(before > 0 ? { rim: mixHex(VOID.ink, FARM.ink, before) } : {}) }]
    }
    return {
      cells: box(-9, -5, 9, 4),
      exit: EXIT,
      lane,
      state: { begin: slot.begin, lane },
      // A ghost as the dark opens; a ball again when he wakes in the bed.
      changes: [{ at: at(HORIZON), ghost: true }, { at: at(WAKE), ghost: false }],
      riders,
    }
  },
  (slot) => {
    const shots: PartShot[] = [
      // Miller's last framing, then out to the hole as the Ranger comes round.
      { t: slot.begin, cells: 8, hold: [-1.44, 0.43], w: 0.85 },
      { t: CATCH, cells: 5.4, hold: [C[0] + 0.55, C[1] + 0.1], w: 0.75 },
      { t: NODE_A, cells: 7, hold: [C[0] + 0.25, C[1] + 0.1], w: 0.85 },
      // Stand back for the whole of it: the disk end to end, the dark, the halo over it.
      { t: BEHIND + 0.3, cells: 8.6, hold: [C[0], C[1] - 0.2], w: 1 },
      { t: NODE_B, cells: 8.2, hold: [C[0], C[1] - 0.2], w: 1 },
      // The second pass, close in over the top: the lensed halo fills the frame.
      { t: CREST, cells: 5.6, hold: [C[0], C[1] - 0.45], w: 0.92 },
      { t: NODE_B2, cells: 5.6, hold: [C[0], C[1] - 0.1], w: 0.95 },
      { t: RELEASE, cells: 5.8, hold: [C[0], C[1]], w: 0.95 },
      { t: HORIZON, cells: 3.4, hold: F, w: 1 },
      // Into the lattice with him, the rooms coming at us round him; Murph's comes up, the whole row from behind, the lander
      // at its right-hand end, for the sweep.
      { t: PASS_A, cells: 3.0, hold: [(F[0] + P_L[0]) / 2, F[1] + 0.55], w: 1 },
      { t: LAND, cells: 2.35, hold: [back(0.5), Y_BALL - 0.12], w: 1 },
      { t: LAST_BOOK, cells: 2.35, hold: [back(0.5), Y_BALL - 0.12], w: 1 },
      // In on the watch as he comes to it, and closer as he touches it, so its hand is seen to start.
      { t: AT_WATCH + 0.1, cells: 1.35, hold: [(SHORT_OF_WATCH[0] + WATCH_X) / 2, Y_BALL - 0.06], w: 1 },
      { t: TOUCH + 0.25, cells: 0.95, hold: [WATCH_X - 0.08, Y_BALL - 0.04], w: 1 },
      { t: PULL0, cells: 0.92, hold: [WATCH_X - 0.08, Y_BALL - 0.04], w: 1 },
      // The grand pull-back: Murph's bookcase is one of rooms going on every way, into the depth. Out, and then it goes on
      // out, slowly: the wide is held long enough to be looked at before it lets him go.
      { t: PULL1, cells: 9.6, hold: [back(0.75), Y_BALL + 0.15], w: 1 },
      { t: CLOSE, cells: 11.2, hold: [back(0.75), Y_BALL + 0.15], w: 1 },
      // It lets him go: with him as he falls back through it, closer, looking the way he goes; the room opens under him.
      { t: CLOSE + 0.55, cells: 4.6, off: [0.05, 0.45], w: 0 },
      { t: OPEN0, cells: 3.0, off: [0.05, 0.45], w: 0 },
      // Down with him out of the tesseract, to the room at night, a little wide, the bed and the window. While he lies
      // awake the camera comes in on him, slowly, the whole of the decay, and arrives on the framing Act II opens on.
      // (One move, from the pillow to the end of the cue: a key at WAKE + 0.8 had been left behind when the wake moved
      // later, and squeezed the whole push into the last third of a second.)
      { t: IN_BED + 0.15, cells: ROOM_CELLS + 0.5, hold: roomPt([ROOM_HOLD[0] - 0.08, ROOM_HOLD[1] + 0.12]), w: 1 },
      { t: ACT1_END, cells: ROOM_CELLS, hold: roomPt(ROOM_HOLD), w: 1 },
    ]
    return shots
  },
)

/* ------------------------------------------------------------------ drawing */

const rgba = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0, Math.min(1, a))})`
}

/** Vapour, or a pool of light (pixels): flat and uninked, a wider fainter disc round a smaller one. No soft halo. */
function vapour(p: p5, x: number, y: number, r: number, hex: string, a: number): void {
  if (a <= 0.005 || r <= 0) return
  const ctx = p.drawingContext as CanvasRenderingContext2D
  ctx.fillStyle = rgba(hex, a * 0.22)
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
  ctx.fillStyle = rgba(hex, a * 0.3)
  ctx.beginPath()
  ctx.arc(x, y, r * 0.55, 0, TAU)
  ctx.fill()
}

function bar(p: p5, ink: string, weight: number, fill: string, w: number, pts: Pt[]): void {
  p.noFill()
  p.stroke(ink)
  p.strokeWeight(w + weight * 2)
  p.beginShape()
  for (const [x, y] of pts) p.vertex(x, y)
  p.endShape()
  p.stroke(fill)
  p.strokeWeight(Math.max(1, w))
  p.beginShape()
  for (const [x, y] of pts) p.vertex(x, y)
  p.endShape()
}

/** How far the dark has opened round the ball: 1 until the horizon, then fast past the frame. */
const swellAt = (T: number): number => 1 + 30 * easeInQuad(clamp((T - HORIZON) / 0.62))
/** How much of the inside is up: the lattice, the rail, the case. */
const insideAt = (T: number): number => smooth(T, HORIZON + 0.25, HORIZON + 0.7)
/**
 * The bridge: the back of the case falls away above him as he goes, and the
 * lattice folds in behind him and fades as he falls through it; then only
 * the dark, and the warm light ahead, and the room opening out of the light.
 */
const closeAt = (T: number): number => smooth(T, CLOSE - 0.05, CLOSE + 1.05)
const latticeAt = (T: number): number => insideAt(T) * (1 - smooth(T, CLOSE + 0.35, CLOSE + 1.15))
/** How far the room has opened round the warm light, as a radius (cells): shut, then out past the frame by the time he is down. */
const openAt = (T: number): number => (T <= OPEN0 ? 0 : 7.12 * easeInQuad(clamp((T - OPEN0) / (IN_BED + 0.1 - OPEN0))))
/** How much of the room shows through the opening: none while it is small enough to read as a thing beside him. */
const roomShows = (T: number): number => (T >= IN_BED + 0.1 ? 1 : smooth(openAt(T), 0.25, 0.9))
/** The room is fully there (no window onto it) once it has opened past the frame. */
const roomAt = (T: number): number => (T >= IN_BED + 0.1 ? 1 : T > OPEN0 ? 0.999 : 0)

function drawAll(p: p5, s: GargState, c: Ctx): void {
  const T = s.begin + c.t
  if (T < HORIZON + 0.62) drawGargantua(p, c, T)
  if (T > HORIZON + 0.1) drawInside(p, s, c, T)
}

/* ------------------------------------------------------------------ Gargantua */

interface HoleLook {
  cx: number
  cy: number
  /** The dark's radius, cells. */
  r: number
}

function holeLook(T: number): HoleLook {
  const g = swellAt(T)
  const r = sizeAt(T) * g
  // It opens about the ball's stopping place.
  return { cx: F[0] + (C[0] - F[0]) * g, cy: F[1] + (C[1] - F[1]) * g, r }
}

/** What has gone through the disk, and when: it rings from there, and the ring runs on round it with the gas. */
const ripplesAt = (T: number): Ripple[] =>
  NODES.filter(([at]) => T >= at && T < at + 1.1).map(([at, power]) => {
    const th = theta.at(at)
    return { side: Math.cos(th) > 0 ? 0 : Math.PI, r: rOrbit(th), ago: T - at, power }
  })

/**
 * The hole: the disk as light bends round it (`disk.ts`), turning, and the dark. `only` half of it, when he is behind
 * it: the arches beyond him, then him, then the dark and the near side of the disk before him. `fade` is how much of
 * the light is left while the dark opens; the dark is blacker than the sky until then, when it is what he falls into.
 */
function holeSolid(p: p5, c: Ctx, T: number, only?: 'beyond' | 'before'): void {
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const h = holeLook(T)
  // The dark opens past the frame on every side, and takes the light with it.
  const light = presentAt(T) * (1 - smooth(T, HORIZON + 0.2, HORIZON + 0.38))
  ctx.save()
  ctx.translate(h.cx * c.k, h.cy * c.k)
  ctx.rotate(TILT)
  drawDisk(ctx, { px: h.r * c.k, t: T, light, dark: mixHex('#04060D', VOID.bg, smooth(T, HORIZON - 0.1, HORIZON + 0.35)), ripples: ripplesAt(T), flare: knock(T - SWALLOW, 0.22), only }, () => {
    const sw = swingAt(T)
    if (sw.behind && T > NODE_A) einstein(ctx, inHole(sw.p, T))
  })
  ctx.restore()
}
/** The dark a thing before the disk's light is outlined in: the stage's pale ink is lost on it. */
const BEFORE_LIGHT = '#170D12'
/** How much of the disk's light there is behind a point of the hole's plane, 0..1: the arches, and the blade across the dark. */
function lightBehind([x, y]: Pt): number {
  const d = Math.hypot(x, y)
  // Over the dark a ring half as wide again as it; under it a crescent, as deep as it is far down.
  const out = y < 0.05 ? 0 : Math.min(1, y / d)
  const arch = smooth(d, 0.86, 0.98) * (1 - (y < 0.05 ? smooth(d, 1.36, 1.56) : smooth(d, 1.02 + 0.12 * out, 1.08 + 0.2 * out)))
  const blade = (1 - smooth(Math.abs(x), 2.8, 3.5)) * smooth(y, -0.1, -0.02) * (1 - smooth(y, 0.08, 0.18))
  return Math.max(arch, blade)
}
/** The ink of what flies round it, with the hole's light behind it or not. */
const inkOver = (ink: string, q: Pt, T: number): string => {
  const on = lightBehind(inHole(q, T)) * smooth(T, CATCH - 0.3, CATCH) * (1 - smooth(T, HORIZON - 0.1, HORIZON))
  return on > 0.004 ? mixHex(ink, BEFORE_LIGHT, on) : ink
}
/** Whether he is behind it, on the claw. */
const behindAt = (T: number): boolean => T >= CATCH && T <= RELEASE && swingAt(T).behind
/** A point of the stage in the hole's own plane, in its dark's radii. */
const inHole = (q: Pt, T: number): Pt => {
  const s = sizeAt(T)
  return rot((q[0] - C[0]) / s, (q[1] - C[1]) / s, -TILT)
}

/** In Miller's sky its light is quiet until the ball comes off the crest at it: then it is the only thing. */
const presentAt = (T: number): number => 0.7 + 0.3 * smooth(T, beat(179.2), beat(180.2))

function drawGargantua(p: p5, c: Ctx, T: number): void {
  // Behind it: the arches, then the Ranger; what is before them goes over the ball (`drawOver`).
  const behind = behindAt(T)
  holeSolid(p, c, T, behind ? 'beyond' : undefined)
  if (!behind) drawTars(p, c, T)
  drawRanger(p, c, T)
}

/**
 * Behind the dark, the ball's own light wraps its rim: a crescent on his side of it and a thinner one across from it,
 * running round to meet as he passes the middle. Just inside the hair of the disk's own light. (In the hole's plane and
 * its dark's radii.)
 */
function einstein(ctx: CanvasRenderingContext2D, at: Pt): void {
  const e = clamp(1 - (Math.hypot(at[0], at[1]) - 0.55) / 1.1)
  if (e <= 0) return
  const phi = Math.atan2(at[1], at[0])
  const near = Math.PI * 1.25 * Math.pow(e, 0.8)
  const across = near * Math.pow(e, 0.7) - 0.25
  const lobe = (from: number, wide: number) => (wide <= 0.05 ? 0 : Math.max(0, 1 - (Math.abs(Math.atan2(Math.sin(from), Math.cos(from))) / wide) ** 2))
  ctx.fillStyle = BALL
  ctx.beginPath()
  ctx.arc(0, 0, 1, 0, TAU)
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * TAU
    const r = 1 - 0.052 * Math.min(1, 1.5 * e) * Math.min(1, lobe(a - phi, near) + 0.8 * lobe(a - phi - Math.PI, across))
    if (i) ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
    else ctx.moveTo(r, 0)
  }
  ctx.fill('evenodd')
}

/** The Ranger, the tether and the claw's mount; the claw's jaws are drawn over the ball. */
function drawRanger(p: p5, c: Ctx, T: number): void {
  if (T < LIFT || T > RELEASE + 3) return
  const sp = shipAt(T)
  c = { ...c, ink: inkOver(c.ink, sp, T) }
  const { k, ink, weight } = c
  const X = (v: number) => v * k
  const v = vel(shipAt, T)
  const vs = Math.hypot(v[0], v[1]) || 1
  const f: Pt = [v[0] / vs, v[1] / vs]
  // Off the water it turns from Miller's pose (nose on, belly down) to its heading.
  const turn = smooth(T, LIFT, LIFT + 0.5)
  if (turn < 1) {
    const fx = 1 + (f[0] - 1) * turn
    const fy = f[1] * turn
    const fl = Math.hypot(fx, fy) || 1
    f[0] = fx / fl
    f[1] = fy / fl
  }
  // It keeps the way up it stood on the water, square to its heading: the canopy never goes under. Once it turns
  // up the wave at the hole (182½) that is its belly to the hole, the way the tether hangs, all the way round.
  const b: Pt = [-f[1], f[0]]
  const S = shipScale(T)
  // Miller's drawing of it (`drawRangerShip`), in its own units: forward along f, belly along b, flown by its anchor.
  const Z = RANGER_SCALE * S
  const [ax, ay] = RANGER_ANCHOR
  const W = (x: number, y: number): Pt => {
    const u = (x - ax) * Z
    const w = (y - ay) * Z
    return [sp[0] + u * f[0] + w * b[0], sp[1] + u * f[1] + w * b[1]]
  }
  const claw = clawAt(T)
  // The tether, from the winch under the belly to the claw, and the claw's mount at its end.
  if (claw.reel > 0.02) {
    const winch = W(ax, ay + 0.03)
    outline(p, ink, weight * 0.55)
    p.line(X(winch[0]), X(winch[1]), X(claw.base[0]), X(claw.base[1]))
    solid(p, ink, weight * 0.6, DARK.slate)
    p.circle(X(claw.base[0]), X(claw.base[1]), X(0.09 * smooth(claw.reel, 0, 0.35)))
  }
  // Its lamp blinks on what it does: the lift, the catch, letting TARS go, letting the ball go.
  let blink = 0
  for (const at of [LIFT, CATCH, LATCH, RELEASE]) if (T >= at) blink = knock(T - at, 0.18)
  const lifted = T - LIFT
  p.push()
  p.translate(X(sp[0]), X(sp[1]))
  p.applyMatrix(f[0], f[1], b[0], b[1], 0, 0)
  p.scale(Z)
  p.translate(X(-ax), X(-ay))
  // Its lines keep the stage's weight, a little lighter as it gets small.
  const cs: Ctx = { ...c, weight: (weight * (0.7 + 0.3 * S)) / Z }
  drawRangerShip(p, cs, {
    at: T,
    hood: rangerHood(T),
    kick: 0,
    // Off the water its legs fold up into the belly, from where the feet stood.
    fold: smooth(T, LIFT + 0.12, LIFT + 0.8),
    feet: RANGER_FEET,
    blink,
    // The belly engines lift it off the water on the beat, and are out before it rolls.
    thrust: (0.3 + 0.7 * knock(lifted, 0.2)) * (1 - smooth(lifted, 0.12, 0.34)),
    // The main engine: lit at the periapsis, and as it goes.
    burn: Math.max(knock(T - NODE_B2, 0.35) * smooth(T, NODE_B2 - 0.03, NODE_B2), smooth(T, RELEASE, RELEASE + 0.15)),
    detail: smooth(S, 0.4, 0.8),
  })
  tarsClamp(p, cs, T)
  p.pop()
  // Letting TARS go: a breath of gas off the clamp. Vapour, not a cloud: in the vacuum it spreads and thins, uninked.
  const gas = T - LATCH
  if (gas >= 0 && gas < 0.8) {
    const u = gas / 0.8
    const [gx, gy] = W(ax, -0.2 - 1.0 * Math.sqrt(u))
    vapour(p, X(gx), X(gy), X(0.06 + 0.14 * Math.sqrt(u)), VOID.ink, 0.55 * (1 - u) ** 1.5)
  }
  const rel = T - RELEASE
  if (rel >= 0 && rel < 0.8) {
    const u = rel / 0.8
    vapour(p, X(claw.base[0] + (claw.dir[0] * 0.1 + 0.05) * (1 + u)), X(claw.base[1] + claw.dir[1] * 0.1 * (1 + u)), X(0.05 + 0.1 * Math.sqrt(u)), VOID.ink, 0.5 * (1 - u) ** 1.5)
  }
}

/**
 * The clamp on the Ranger's back that TARS rides in (the ship's units): two
 * jaws on the spine, behind the canopy. TARS catches hold under the tail as
 * the ship skims past (179½) and comes round onto its back as it climbs; the
 * clamp shuts on it on 181, with the claw on the ball, and springs on 182.
 */
function tarsClamp(p: p5, c: Ctx, T: number): void {
  const { k, ink, weight } = c
  const X = (v: number) => v * k
  const [ax] = RANGER_ANCHOR
  const spine = -0.05
  // Flat along the spine, stowed; up and open as TARS comes round; shut; sprung; and down flat again.
  const up = smooth(T, CATCH - 0.4, CATCH - 0.15) * (1 - smooth(T, LATCH + 0.35, LATCH + 0.8))
  const shut = smooth(T, CATCH - 0.06, CATCH) * (1 - smooth(T, LATCH - 0.02, LATCH + 0.04))
  const kick = T > LATCH ? 0.25 * Math.exp(-(T - LATCH) / 0.12) : 0
  for (const s of [-1, 1]) {
    const lean = s * (1.45 - 0.9 * up - 0.85 * shut + kick)
    const foot: Pt = [ax + s * 0.12, spine]
    const tip: Pt = [foot[0] + Math.sin(lean) * 0.2, foot[1] - Math.cos(lean) * 0.2]
    outline(p, ink, weight * 2.1)
    p.line(X(foot[0]), X(foot[1]), X(tip[0]), X(tip[1]))
    p.stroke(DARK.hull)
    p.strokeWeight(weight * 1.0)
    p.line(X(foot[0]), X(foot[1]), X(tip[0]), X(tip[1]))
  }
}

/** The claw at `T`: its mount, the way it points (to the ball), and how open its jaws are. */
function clawAt(T: number): { base: Pt; dir: Pt; open: number; ball: Pt; reel: number } {
  const sp = shipAt(T)
  let ball: Pt
  if (T >= CATCH && T <= RELEASE) ball = swingPt(T)
  else {
    // Empty, it hangs from the Ranger toward the hole.
    const dx = C[0] - sp[0]
    const dy = C[1] - sp[1]
    const d = Math.hypot(dx, dy) || 1
    ball = [sp[0] + (TETHER * dx) / d, sp[1] + (TETHER * dy) / d]
  }
  const dx = ball[0] - sp[0]
  const dy = ball[1] - sp[1]
  const d = Math.hypot(dx, dy) || 1
  const dir: Pt = [dx / d, dy / d]
  // Reeled in to the winch until the ship has turned its belly to the hole, up the wave; then paid out, opening.
  const reel = T >= CATCH ? 1 : smooth(T, LIFT + 1.2, LIFT + 1.75)
  const base: Pt = [sp[0] + (ball[0] - dir[0] * (R + 0.07) - sp[0]) * reel, sp[1] + (ball[1] - dir[1] * (R + 0.07) - sp[1]) * reel]
  let open = 0.95 * reel
  if (T > CATCH - 0.08) {
    const u = smooth(T, CATCH - 0.08, CATCH)
    const over = T > CATCH ? -0.1 * Math.exp(-(T - CATCH) / 0.08) * Math.cos((T - CATCH) * 30) : 0
    open = 0.95 * (1 - u) + over
  }
  if (T > RELEASE - 0.02) open = 1.1 * easeOutCubic(clamp((T - RELEASE + 0.02) / 0.12))
  return { base, dir, open, ball, reel }
}

/** The jaws, over the ball. */
function drawJaws(p: p5, c: Ctx, T: number): void {
  if (T < CATCH - 2.5 || T > RELEASE + 3) return
  const { k, weight } = c
  const { base, dir, open, reel } = clawAt(T)
  const ink = inkOver(c.ink, base, T)
  if (reel < 0.02) return
  const nx = -dir[1]
  const ny = dir[0]
  // Coming out of the winch it grows to its size.
  const q = smooth(reel, 0, 0.35)
  const W = (along: number, out: number): Pt => [(base[0] + (nx * along + dir[0] * out) * q) * k, (base[1] + (ny * along + dir[1] * out) * q) * k]
  for (const side of [-1, 1]) {
    const piv: Pt = [side * 0.07, 0]
    const pts: Pt[] = [
      [side * 0.07, 0],
      [side * 0.16, 0.1],
      [side * 0.12, 0.22],
    ]
    const ang = side * open
    const rotd = pts.map(([a, o]) => {
      const da = a - piv[0]
      const dO = o - piv[1]
      return W(piv[0] + da * Math.cos(ang) + dO * Math.sin(ang), piv[1] - da * Math.sin(ang) + dO * Math.cos(ang))
    })
    bar(p, ink, weight * 0.5, DARK.hull, k * 0.04, rotd)
  }
}

/** TARS: on the Ranger's back, then let go on 182 and in, turning, slower and slower, gone on 183½. */
function tarsAt(T: number): { p: Pt; a: number; s: number; on: number } | null {
  const shipBack = (u: number): Pt => {
    const sp = shipAt(u)
    const dx = sp[0] - C[0]
    const dy = sp[1] - C[1]
    const d = Math.hypot(dx, dy) || 1
    return [sp[0] + (dx / d) * backOff(u), sp[1] + (dy / d) * backOff(u)]
  }
  // Before the pickup TARS is Miller's, on the wave; from it, on the Ranger's back, at the Ranger's size.
  if (T < PICK) return null
  const big = 1 + 2.76 * clamp((shipScale(T) - 0.32) / 0.68)
  if (T < LATCH) return { p: shipBack(T), a: 0.4, s: big, on: 1 }
  if (T > SWALLOW) return null
  const p0 = shipBack(LATCH)
  const v0 = vel(shipBack, LATCH - 0.003)
  const target = onStage([-0.15, -0.42], T)
  const D = SWALLOW - LATCH
  const u = clamp((T - LATCH) / D)
  // It goes in with the Ranger's speed and a push toward the hole, and time stops for it.
  const kick: Pt = [(C[0] - p0[0]) * 0.9, (C[1] - p0[1]) * 0.9]
  const pt = hermite(p0, [v0[0] * 0.35 + kick[0], v0[1] * 0.35 + kick[1]], target, [0, 0], D, easeOutCubic(u) * 0.35 + u * 0.65)
  return { p: pt, a: 0.4 + 5 * (1 - Math.pow(1 - u, 2.2)), s: 1 - 0.55 * u, on: 1 - 0.55 * u }
}

function drawTars(p: p5, c: Ctx, T: number): void {
  const t = tarsAt(T)
  if (!t) return
  const { k, ink, weight } = c
  const X = (v: number) => v * k
  const L = 0.17 * t.s
  const Wd = 0.05 * t.s
  const ctx = p.drawingContext as CanvasRenderingContext2D
  p.push()
  ctx.globalAlpha = t.on
  for (let q = 0; q < 4; q++) {
    const a = t.a + (q * Math.PI) / 2
    p.push()
    p.translate(X(t.p[0] + Math.cos(a) * L * 0.5), X(t.p[1] + Math.sin(a) * L * 0.5))
    p.rotate(a)
    solid(p, ink, weight * 0.5, mixHex(DARK.slate, DARK.hull, 0.22))
    p.rect(0, 0, X(L), X(Wd), X(0.008))
    if (q === 1) {
      p.noStroke()
      p.fill(DARK.ice)
      p.rect(X(L * 0.15), 0, X(L * 0.25), X(Wd * 0.4))
    }
    p.pop()
  }
  p.pop()
}

/* ------------------------------------------------------------------ the tesseract */

function drawInside(p: p5, s: GargState, c: Ctx, T: number): void {
  const { k } = c
  const X = (v: number) => v * k
  const f = frame(p, k)
  const ctx = p.drawingContext as CanvasRenderingContext2D
  // Inside the dark: nothing but what the lattice is made of.
  const dark = smooth(T, HORIZON + 0.18, HORIZON + 0.36)
  if (dark > 0) {
    p.noStroke()
    p.fill(alpha(p, VOID.bg, dark))
    p.rect(X(f.cx), X(f.cy), X(f.x1 - f.x0 + 0.2), X(f.y1 - f.y0 + 0.2))
  }
  // Solid the whole time it is there: it comes up out from under the dark, and goes back under it as he falls away. Come
  // up and gone by thinning, every room showed through the one in front of it.
  const lit = latticeAt(T)
  if (lit > 0.002) {
    // Murph's case, as deep in as it still is (all of it, the lattice round it included, scaled toward the one point).
    const dv = diveAt(T)
    const deep = depthScale(dv)
    drawShafts(p, c, T)
    // The back of the case, falling away above him as he goes: smaller, and gone.
    const away = 1 - 0.5 * smooth(T, CLOSE, CLOSE + 1.1)
    const cx = back(0.78)
    const cy = BK[1] - 0.65
    p.push()
    p.translate(X(VP[0]), X(VP[1]))
    p.scale(deep)
    p.translate(-X(VP[0]), -X(VP[1]))
    p.translate(X(cx), X(cy))
    p.scale(away)
    p.translate(-X(cx), -X(cy))
    drawCaseBack(p, c, T)
    p.pop()
    if (dv > 0) drawPassing(p, c, T)
    if (lit < 0.998) {
      p.noStroke()
      p.fill(alpha(p, VOID.bg, 1 - lit))
      p.rect(X(f.cx), X(f.cy), X(f.x1 - f.x0 + 0.2), X(f.y1 - f.y0 + 0.2))
    }
  }
  drawStreaks(p, c, T, f)
  drawWarmth(p, c, T)
  if (roomAt(T) > 0 && roomShows(T) > 0.002) {
    ctx.save()
    ctx.globalAlpha *= roomShows(T)
    if (T < IN_BED + 0.1) {
      ctx.beginPath()
      ctx.arc(X(OPENING[0]), X(OPENING[1]), X(openAt(T)), 0, TAU)
      ctx.clip()
    }
    p.push()
    p.translate(X(EXIT[0]), X(EXIT[1]))
    drawRoom(p, farm(c), T - ACT2)
    p.pop()
    ctx.restore()
  }
  void s
}

/** How far apart the rooms stand, across and down (cells). */
const PITCH: Pt = [3.1, 2.25]
/** How far back a room's shaft is seen to run, in rooms, and how far apart its ribs are. */
const SHAFT = 2.6
const RIB = 0.52

/**
 * The lattice he is in: the room again every way, beside it, above and below, and each one solid, not a frame: a shaft
 * that runs straight back from its room toward the one point, every hour of that room one behind another. Ribs stand
 * round the shafts at even steps of time and travel back down them, all together, so the whole of it is seen to run.
 * Flat, in steps of tone, and nothing shows through anything: a shaft's side, its floor or ceiling, the lit cell across
 * its end (`hourCell`), and the dark between. Brightest beside Murph's, and going out into the dark with distance; the
 * pull-back after the watch shows how far they go.
 */
function drawShafts(p: p5, c: Ctx, T: number): void {
  const { k } = c
  const X = (v: number) => v * k
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const dv = diveAt(T)
  const far = smooth(T, PULL0, PULL1 - 0.15)
  const wide = Math.max(far, smooth(dv, 0.15, 0.9))
  // The one point the shafts run to: behind the lander while he is at the row, and behind the middle of the room by the
  // time all of it is in the frame, so the whole lattice is square about her room.
  const eye: Pt = [VP[0] + (back(0.775) - VP[0]) * far, VP[1] + (BK[1] + (SHELF_TOP - 0.6 + FLOOR) / 2 - VP[1]) * far]
  const toward = (q: Pt, sc: number): Pt => [eye[0] + (q[0] - eye[0]) * sc, eye[1] + (q[1] - eye[1]) * sc]
  const x0 = back(2.05)
  const x1 = back(-0.5)
  const y0 = BK[1] + SHELF_TOP - 0.665
  const y1 = BK[1] + FLOOR
  // The ribs go back a step every 1.25 s, a beat of the tick: slowly enough to be followed.
  const phase = (((T - HORIZON) / 1.25) % 1) * RIB
  const depths = [0]
  for (let d = phase; d < SHAFT; d += RIB) if (d > 0.02) depths.push(d)
  depths.push(SHAFT)
  const rooms: { i: number; j: number; lit: number }[] = []
  // As many rows and columns as the frame has room for, going out into the dark on their own: a set few ended in a tall
  // frame, or a very wide one, as the ruled edge of a block.
  const f = frame(p, k)
  const col = PITCH[0] * depthScale(dv)
  const reach = Math.min(6, Math.max(2 + Math.round(3 * wide), Math.ceil(Math.max(eye[0] - f.x0, f.x1 - eye[0]) / col)))
  const row = PITCH[1] * depthScale(dv)
  const above = Math.min(7, Math.max(1 + Math.round(3 * wide), Math.ceil((eye[1] - f.y0) / row)))
  const below = Math.min(7, Math.max(2 + Math.round(2 * far), Math.ceil((f.y1 - eye[1]) / row)))
  for (let i = -reach; i <= reach; i++) {
    for (let j = -above; j <= below; j++) {
      if (i === 0 && j === 0) continue
      const dist = Math.hypot(i, j * 1.25)
      // (And out altogether by the last there is, so no frame comes to an end of them.)
      const lit = (0.98 / (1 + 0.24 * dist * dist)) * (1 - smooth(Math.abs(i), 3.4, 6.4)) * (1 - smooth(Math.abs(j), 3, 7.4))
      if (lit > 0.012) rooms.push({ i, j, lit })
    }
  }
  // The outer ones first: every shaft leans in toward the one point, behind the rooms nearer it.
  rooms.sort((a, b) => Math.hypot(b.i, b.j) - Math.hypot(a.i, a.j))
  // As it lets him go it folds in behind him, and away.
  const fold = 1 - 0.8 * closeAt(T)
  p.push()
  p.translate(X(BY_WATCH[0]), X(BY_WATCH[1]))
  p.scale(fold)
  p.translate(-X(BY_WATCH[0]), -X(BY_WATCH[1]))
  const scales = depths.map((d) => depthScale(dv + d))
  for (const { i, j, lit } of rooms) {
    const ox = i * PITCH[0]
    const oy = j * PITCH[1]
    // The two of its edges on the side of the one point: what we see of its side, and of its floor or ceiling.
    const ix = eye[0] < x0 + ox ? x0 + ox : x1 + ox
    const iy = eye[1] < y0 + oy ? y0 + oy : y1 + oy
    const side = ix < eye[0] || ix > eye[0] ? (eye[0] >= x0 + ox && eye[0] <= x1 + ox ? 0 : 1) : 0
    const level = eye[1] >= y0 + oy && eye[1] <= y1 + oy ? 0 : 1
    const seen = lit * (dv > 0 ? 1 - 0.35 * clamp(dv / DIVE0) : 1)
    const wall = hourOf(i, j)
    for (let n = depths.length - 2; n >= 0; n--) {
      const s0 = scales[n]
      const s1 = scales[n + 1]
      const deep = depths[n] / SHAFT
      const tone = seen * (1 - deep) ** 1.6
      if (tone < 0.012) continue
      const quad = (a: Pt, b: Pt, amount: number) => {
        const [ax, ay] = toward(a, s0)
        const [bx, by] = toward(b, s0)
        const [cx, cy] = toward(b, s1)
        const [dx, dy] = toward(a, s1)
        ctx.fillStyle = dimmed(wall, amount)
        ctx.beginPath()
        ctx.moveTo(X(ax), X(ay))
        ctx.lineTo(X(bx), X(by))
        ctx.lineTo(X(cx), X(cy))
        ctx.lineTo(X(dx), X(dy))
        ctx.closePath()
        ctx.fill()
      }
      if (level) quad([x0 + ox, iy], [x1 + ox, iy], tone * 0.42)
      if (side) quad([ix, y0 + oy], [ix, y1 + oy], tone * 0.62)
      // The rib round it there, and the threads its corners draw back to the next: the lines of it all run to her room.
      ctx.strokeStyle = rgba(THREAD, Math.min(1, 1.25 * tone))
      ctx.lineWidth = Math.max(0.6, X(0.014 * s0))
      ctx.beginPath()
      const line = (a: Pt, sa: number, b: Pt, sb: number) => {
        const [ax, ay] = toward(a, sa)
        const [bx, by] = toward(b, sb)
        ctx.moveTo(X(ax), X(ay))
        ctx.lineTo(X(bx), X(by))
      }
      if (n > 0 && level) line([x0 + ox, iy], s0, [x1 + ox, iy], s0)
      if (n > 0 && side) line([ix, y0 + oy], s0, [ix, y1 + oy], s0)
      for (const x of [x0 + ox, x1 + ox]) if (level || x === ix) line([x, iy], s0, [x, iy], s1)
      if (side) for (const y of [y0 + oy, y1 + oy]) if (y !== iy || !level) line([ix, y], s0, [ix, y], s1)
      ctx.stroke()
    }
    const [ax, ay] = toward([x0 + ox, y0 + oy], scales[0])
    const [bx, by] = toward([x1 + ox, y1 + oy], scales[0])
    if (offCanvas(ctx, X(ax), X(ay), X(bx), X(by))) continue
    hourCell(ctx, X(ax), X(ay), X(bx), X(by), seen, i, j, Math.max(0.8, X(0.018 * scales[0])))
  }
  p.pop()
}
/** Whether a box in the current drawing's coordinates lands wholly off the canvas, as it is transformed now. */
function offCanvas(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): boolean {
  const m = ctx.getTransform()
  let lx = Infinity
  let ly = Infinity
  let hx = -Infinity
  let hy = -Infinity
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    const px = m.a * x + m.c * y + m.e
    const py = m.b * x + m.d * y + m.f
    lx = Math.min(lx, px)
    hx = Math.max(hx, px)
    ly = Math.min(ly, py)
    hy = Math.max(hy, py)
  }
  const pad = 2
  return hx < -pad || hy < -pad || lx > ctx.canvas.width + pad || ly > ctx.canvas.height + pad
}

/**
 * The light of each hour, a room at a time along the row: Murph's lamplit now in the middle, the day going back from it
 * through sunset to its night on the left, and on from it through a clear morning to the next on the right.
 */
const HOURS: string[] = ['#33306E', '#6A3F86', '#B84B6C', '#E8744A', '#F4AC52', '#FAE0A6', '#C2E4F0', '#78BEE0', '#4C86C4', '#30509A']
/** What each hour's light goes down through on its way to the dark: its own dusk. Straight into the dark, gold went to mud. */
const DUSKS: string[] = ['#1C1B45', '#3A2156', '#6B2A50', '#8A3A3E', '#96552F', '#9C7650', '#5484AA', '#3A6E96', '#284F8C', '#1C2F66']
interface Hour { light: string; dusk: string }
const NOON = 4.6
/** The hour at `i` rooms along and `j` down: a row down is a little later. */
function hourOf(i: number, j: number): Hour {
  const h = Math.max(0, Math.min(HOURS.length - 1.001, NOON + i * 1.1 + j * 0.3))
  const n = Math.floor(h)
  return { light: mixHex(HOURS[n], HOURS[n + 1], h - n), dusk: mixHex(DUSKS[n], DUSKS[n + 1], h - n) }
}
/** An hour's light, `lit` of it. */
const dimmed = ({ light, dusk }: Hour, lit: number): string =>
  lit >= 0.5 ? mixHex(dusk, light, Math.min(1, lit * 2 - 1)) : mixHex(VOID.bg, dusk, Math.max(0, lit * 2))
/** The threads of light the lattice is strung on. */
const THREAD = '#F3C169'

/** Her case and what stands in it, as shares of a cell of the lattice, in one flat shape: what every hour of her room has in it. */
const CASE: { always: [number, number, number, number][]; row: [number, number, number, number][] } = (() => {
  const top = SHELF_TOP - 0.665
  const at = (x0: number, y0: number, x1: number, y1: number): [number, number, number, number] =>
    [(2.05 - x1) / 2.55, (y0 - top) / (FLOOR - top), (2.05 - x0) / 2.55, (y1 - top) / (FLOOR - top)]
  const mid = SHELF_TOP + 0.46
  const always = [
    at(-0.5, SHELF_TOP - 0.665, 2.05, SHELF_TOP - 0.6), at(-0.45, SHELF_TOP, 2, SHELF_TOP + 0.05), at(-0.45, mid, 2, mid + 0.05), at(-0.5, FLOOR - 0.08, 2.05, FLOOR),
    at(-0.5, SHELF_TOP - 0.6, -0.4, FLOOR), at(1.95, SHELF_TOP - 0.6, 2.05, FLOOR),
    at(1.46, mid - 0.2, 1.64, mid),
    at(-0.35, FLOOR - 0.35, 0.15, FLOOR - 0.08), at(0.65, FLOOR - 0.34, 1.05, FLOOR - 0.08),
  ]
  for (const [i, h] of [0.3, 0.32, 0.28, 0.3, 0.34, 0.3, 0.26, 0.33].entries()) always.push(at(-0.35 + i * 0.108, mid - h, -0.25 + i * 0.108, mid))
  for (let i = 0; i < 5; i++) always.push(at(1.255 + i * 0.1, FLOOR - 0.36 + (i % 2) * 0.03, 1.345 + i * 0.1, FLOOR - 0.08))
  return { always, row: ROW.map((b) => at(b.x - b.w / 2, SHELF_TOP - b.h, b.x + b.w / 2, SHELF_TOP)) }
})()

/**
 * One of the lattice's cells, across the end of its shaft (its corners given): her room again, at its own hour. Two flat
 * tones, the light on its wall and the case that stands before it, with no ink and no colour but the hour's: hers is the
 * only one with anything to look at in it. The hours before now still have her row of books; the hours after do not.
 */
function hourCell(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, lit: number, i: number, j: number, line: number): void {
  const w = x1 - x0
  const h = y1 - y0
  const hour = hourOf(i, j)
  ctx.fillStyle = dimmed(hour, lit)
  ctx.fillRect(x0, y0, w, h)
  // (Rectangles, not one path of them: the pull-back has about a hundred of these cases in it, and it took a phone's frame there from 15 ms to 11.)
  if (lit > 0.03) {
    ctx.fillStyle = dimmed(hour, lit * 0.45)
    for (const [a, b, c, d] of CASE.always) ctx.fillRect(x0 + a * w, y0 + b * h, (c - a) * w, (d - b) * h)
    if (i < 0 || (i === 0 && j < 0)) for (const [a, b, c, d] of CASE.row) ctx.fillRect(x0 + a * w, y0 + b * h, (c - a) * w, (d - b) * h)
  }
  ctx.strokeStyle = rgba(THREAD, Math.min(1, lit * 1.15))
  ctx.lineWidth = line
  ctx.strokeRect(x0, y0, w, h)
}

/** Where the warm light is, that the room opens out of: just over the pillow, where the window's light lies. */
const OPENING: Pt = [IN_PILLOW[0] + 0.05, IN_PILLOW[1] - 0.15]

/** How fast he is falling, 0..1 of the fastest: what the lines streaming past him go by. */
const fallPace = (T: number): number => {
  const u = (T - CLOSE) / (IN_BED - CLOSE)
  return u <= 0 || u >= 1 ? 0 : (12 * u * (1 - u) * (1 - u)) / (16 / 9)
}

/** The gold as "r, g, b", once: the threads are sixteen gradients a frame, and two p5 colours parsed for each cost the fall its frame rate on a phone. */
const GOLD_RGB = [1, 3, 5].map((i) => parseInt(DARK.gold.slice(i, i + 2), 16)).join(', ')
/** The lattice's lines going past him as he falls: a few thin gold threads, streaming up the frame, longer the faster he goes. */
function drawStreaks(p: p5, c: Ctx, T: number, f: ReturnType<typeof frame>): void {
  const pace = fallPace(T) * (1 - smooth(T, CLOSE + 0.9, CLOSE + 1.3))
  if (pace <= 0.02) return
  const { k } = c
  const X = (v: number) => v * k
  const H = f.y1 - f.y0
  const W = f.x1 - f.x0
  const run = (T - CLOSE) * 5.5
  const ctx = p.drawingContext as CanvasRenderingContext2D
  ctx.save()
  ctx.lineCap = 'round'
  // Each thread is bright at its leading (upper) end and fades back along its length, so it reads as going past, not
  // as a scratch on the frame.
  for (let i = 0; i < 16; i++) {
    const x = f.x0 + W * (0.06 + 0.88 * hash(i, 61))
    if (Math.abs(x - f.cx) < 0.22) continue
    const y = f.y1 + 0.5 - ((run * (0.7 + 0.6 * hash(i, 62)) + hash(i, 63) * (H + 1)) % (H + 1))
    const len = 0.3 + 1.5 * pace * (0.6 + 0.4 * hash(i, 64))
    const a = Math.min(1, 0.6 * pace * (0.5 + 0.5 * hash(i, 65)))
    const g = ctx.createLinearGradient(0, X(y), 0, X(y + len))
    g.addColorStop(0, `rgba(${GOLD_RGB}, ${a})`)
    g.addColorStop(1, `rgba(${GOLD_RGB}, 0)`)
    ctx.strokeStyle = g
    ctx.lineWidth = Math.max(1, k * (0.012 + 0.01 * hash(i, 66)))
    ctx.beginPath()
    ctx.moveTo(X(x), X(y))
    ctx.lineTo(X(x), X(y + len))
    ctx.stroke()
  }
  ctx.restore()
}

/** The warm light he drifts toward through the dark: small and far, then near; the room opens out of it. */
function drawWarmth(p: p5, c: Ctx, T: number): void {
  // (It goes as the room comes: left on behind the opening, it stood round the opening's dark edge as a ring.)
  const on = smooth(T, GLOW_ON, OPEN0 + 0.1) * (1 - smooth(T, OPEN0 + 0.06, OPEN0 + 0.17))
  if (on <= 0.005) return
  const { k } = c
  const X = (v: number) => v * k
  const grow = smooth(T, GLOW_ON, IN_BED)
  // A light, not a thing: wide and soft, no bright core the size of a ball beside him. (The one soft light left in the
  // dark, kept because it is the story here: the room he falls into opens out of it. Drawn flat, it read as a disc.)
  const ctx = p.drawingContext as CanvasRenderingContext2D
  for (const [r, hex, a] of [[0.4 + 1.6 * grow, '#F2C681', 0.55 * on], [0.3 + 0.5 * grow, '#FFF2D0', 0.4 * on]] as [number, string, number][]) {
    const x = X(OPENING[0])
    const y = X(OPENING[1])
    const g = ctx.createRadialGradient(x, y, 0, x, y, X(r))
    g.addColorStop(0, rgba(hex, a))
    g.addColorStop(0.4, rgba(hex, a * 0.45))
    g.addColorStop(1, rgba(hex, 0))
    ctx.fillStyle = g
    ctx.fillRect(x - X(r), y - X(r), 2 * X(r), 2 * X(r))
  }
}

/** The opening's edge, feathered into the dark: drawn over the room, last, so the room fades out to it and has no rim. */
function featherOpening(p: p5, c: Ctx, T: number): void {
  const r = openAt(T)
  if (r <= 0.05 || T >= IN_BED + 0.1) return
  const X = (v: number) => v * c.k
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const [ox, oy] = OPENING
  const inner = Math.max(0, r - Math.min(0.9, 0.2 + 0.35 * r))
  ctx.save()
  ctx.globalAlpha *= roomShows(T)
  const g = ctx.createRadialGradient(X(ox), X(oy), X(inner), X(ox), X(oy), X(r))
  g.addColorStop(0, rgba(VOID.bg, 0))
  g.addColorStop(0.9, rgba(VOID.bg, 1))
  g.addColorStop(1, rgba(VOID.bg, 1))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(X(ox), X(oy), X(r) + 1.5, 0, TAU)
  ctx.fill()
  ctx.restore()
}

/** The room is the farm's, drawn in the farm's ink: the replica's own drawing, in the replica's frame (its origin is our exit). */
const farm = (c: Ctx): Ctx => ({ ...c, ink: FARM.ink, bg: FARM.bg, theme: FARM, weight: (c.weight * (FARM.weight ?? 1)) / (VOID.weight ?? 1) })

/** A thing on the top shelf seen from behind, pushed at `at`: it tips away from us into the room (over `dur`) and is gone over the edge. */
function away(at: number, T: number, dur: number): { tip: number; drop: number; gone: boolean } {
  const s = T - at
  if (s < 0) return { tip: 0, drop: 0, gone: false }
  const tip = (Math.PI / 2) * easeInQuad(clamp(s / dur))
  const drop = 0.5 * G_EARTH * Math.max(0, s - dur * 0.6) ** 2
  return { tip, drop, gone: s > dur * 1.1 }
}

/** How one of the tesseract's rooms is: the light of its hour over it all (none for Murph's, now), and what is on its top shelf. */
interface Look {
  wash?: [string, number]
  row: boolean
  lander: boolean
  watch: boolean
}
const MURPHS: Look = { row: true, lander: true, watch: true }

/** Murph's bookcase from behind: its frame dark against the room's light, the books' page-edges to us. */
function drawCaseBack(p: p5, c: Ctx, T: number, look: Look = MURPHS): void {
  const { k } = c
  const X = (v: number) => v * k
  const ink = FARM.ink
  const w = c.weight
  const CAP = SHELF_TOP - 0.6
  const MIDY = SHELF_TOP + 0.46
  const L = -0.45
  const Rr = 2.0
  // Everything here is in the shelf's own frame, mirrored.
  p.push()
  p.translate(X(BK[0]), X(BK[1]))
  p.scale(-1, 1)
  // The room beyond: warm plaster lit by the window, the paper's thin stripes; a little brighter as each thing goes.
  const lit = Math.min(1, [LAND, ...PUSHES].reduce((m, at) => Math.max(m, 0.6 * knock(T - at - 0.08, 0.3)), 0) + 0.4 * smooth(T, LAND, CLOSE))
  p.noStroke()
  p.fill(mixHex(DUST.wall, DUST.light, 0.35 + 0.35 * lit))
  p.rect(X((L + Rr) / 2), X((CAP + FLOOR) / 2), X(Rr - L - 0.1), X(FLOOR - CAP))
  p.stroke(alpha(p, DUST.shade, 0.6))
  p.strokeWeight(Math.max(1, k * 0.012))
  for (let x = L + 0.12; x < Rr - 0.05; x += 0.22) p.line(X(x), X(CAP + 0.03), X(x), X(FLOOR - 0.02))

  // Through the top row, low behind the books, her room: Murph in her bed at dawn, as the opening has her.
  if (look === MURPHS) murphBeyond(p, c, T)

  // The books of the top row: page edges toward us, their covers a line either side; pushed, each tips away (shorter
  // as it turns from us) and drops out of sight behind the board, and the room's light comes through the gap.
  ROW.forEach((b, i) => {
    const a = away(PUSHES[i], T, 0.26)
    if (a.gone || !look.row) return
    const h = b.h * Math.max(0.03, Math.cos(a.tip))
    backOfBook(p, c, b.x, SHELF_TOP + a.drop, b.w * (1 - 0.12 * Math.sin(a.tip)), h, b.color, ink)
  })
  // Each one's going knocks a little dust off the board, which rises and thins in the room's light.
  ROW.forEach((b, i) => {
    const since = T - PUSHES[i] - 0.1
    if (since > 0 && since < 0.9) vapour(p, X(b.x), X(SHELF_TOP - 0.06 - 0.25 * since), X(0.08 + 0.16 * since), DUST.light, 0.9 * (1 - since / 0.9))
  })
  // The lander model, the opening's own; pushed, it tips away the same way (shorter as it turns from us) and drops.
  const la = away(LAND, T, 0.36)
  if (!la.gone && look.lander) {
    p.push()
    p.translate(X(LANDER_X), X(SHELF_TOP + la.drop))
    p.scale(1 - 0.15 * Math.sin(la.tip), Math.max(0.02, Math.cos(la.tip)))
    drawLander(p, { k, ink, weight: w }, 0, 0, 0)
    p.pop()
  }
  // Where it stood, its dust.
  const ls = T - LAND - 0.12
  if (ls > 0 && ls < 1.1) vapour(p, X(LANDER_X), X(SHELF_TOP - 0.08 - 0.25 * ls), X(0.1 + 0.2 * ls), DUST.light, 0.9 * (1 - ls / 1.1))
  // The middle shelf, from behind, and the bottom one's stack and box.
  const mid = [
    [0.1, 0.3, DUST.denim], [0.09, 0.32, DUST.bone], [0.12, 0.28, DUST.rust], [0.08, 0.3, DUST.sage], [0.1, 0.34, DUST.corn],
    [0.11, 0.3, DUST.teal], [0.09, 0.26, DUST.rust], [0.12, 0.33, DUST.bone],
  ] as const
  let x = L + 0.1
  for (const [bw, bh, col] of mid) {
    backOfBook(p, c, x + bw / 2, MIDY, bw, bh, col, ink)
    x += bw + 0.01
  }
  solid(p, ink, w * 0.6, mixHex(DUST.light, ink, 0.4))
  p.rect(X(1.55), X(MIDY - 0.1), X(0.18), X(0.2), X(0.02))
  for (let j = 0; j < 3; j++) {
    solid(p, ink, w * 0.6, mixHex([DUST.teal, DUST.rust, DUST.corn][j], ink, 0.5))
    p.rect(X(-0.1 + j * 0.03), X(FLOOR - 0.08 - 0.045 - j * 0.09), X(0.5 - j * 0.06), X(0.09))
  }
  solid(p, ink, w * 0.6, mixHex(DUST.sage, ink, 0.5))
  p.rect(X(0.85), X(FLOOR - 0.08 - 0.13), X(0.4), X(0.26), X(0.01))
  for (let j = 0; j < 5; j++) backOfBook(p, c, 1.3 + j * 0.1, FLOOR - 0.08, 0.09, 0.28 - (j % 2) * 0.03, [DUST.teal, DUST.rust, DUST.corn, DUST.denim, DUST.sage][j], ink)

  // The frame: sides, cap, boards, in shadow.
  const wood = mixHex(DUST.wood, ink, 0.62)
  solid(p, ink, w * 0.8, wood)
  for (const sx of [L + 0.035, Rr - 0.035]) p.rect(X(sx), X((CAP + FLOOR) / 2), X(0.07), X(FLOOR - CAP))
  p.rect(X((L + Rr) / 2), X(CAP - 0.03), X(Rr - L + 0.1), X(0.07))
  for (const y of [SHELF_TOP, MIDY]) p.rect(X((L + Rr) / 2), X(y + 0.025), X(Rr - L - 0.14), X(0.05))
  p.rect(X((L + Rr) / 2), X(FLOOR - 0.04), X(Rr - L - 0.14), X(0.08))

  // Cooper's watch, standing at the end of the top shelf beyond the lander: its second hand still at 45 until he touches
  // it, and from then ticking its Morse.
  if (!look.watch) {
    washOver(p, k, look, L, Rr, CAP)
    p.pop()
    return
  }
  // The case is drawn mirrored (we are behind it), but the watch faces us through the gap in the row: turn it back so its
  // dial reads true.
  p.push()
  p.translate(X(WATCH_ON_SHELF[0]), 0)
  p.scale(-1, 1)
  p.translate(-X(WATCH_ON_SHELF[0]), 0)
  drawWatch(p, k, ink, w, WATCH_ON_SHELF[0], WATCH_ON_SHELF[1], T, look === MURPHS ? { from: TOUCH } : {})
  p.pop()
  washOver(p, k, look, L, Rr, CAP)
  p.pop()
}

/** The light of another hour over a whole room of the tesseract, case and all. */
function washOver(p: p5, k: number, look: Look, L: number, Rr: number, CAP: number): void {
  if (!look.wash) return
  p.noStroke()
  p.fill(alpha(p, look.wash[0], look.wash[1]))
  // The case and the cap that oversails it, and no further: past them it is a tinted pane hung in the dark.
  p.rect(k * ((L + Rr) / 2), k * ((CAP + FLOOR) / 2), k * (Rr - L + 0.02), k * (FLOOR - CAP + 0.02))
  p.rect(k * ((L + Rr) / 2), k * (CAP - 0.045), k * (Rr - L + 0.12), k * 0.075)
}

/**
 * The two rooms he goes through on the way to Murph's: the same case at
 * other times and other ways up, each in its own lattice turned with it.
 * The first is on its side, in moonlight, after the books have gone (the
 * lander too; the watch is there). The second is upside down in the sepia
 * of years before: the books, the lander, no watch yet. Each comes
 * at him out of the depth, goes round him, and is gone past the frame.
 */
const PASSING: { at: number; turn: number; look: Look; hit: number; ring: number }[] = [
  { at: -2, turn: Math.PI / 2, look: { wash: ['#3E5A86', 0.42], row: false, lander: false, watch: true }, hit: PASS_A, ring: 1 },
  { at: -1, turn: Math.PI, look: { wash: ['#7A5C3E', 0.46], row: true, lander: true, watch: false }, hit: PASS_B, ring: 0.8 },
]

function drawPassing(p: p5, c: Ctx, T: number): void {
  const { k } = c
  const X = (v: number) => v * k
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const dv = diveAt(T)
  const CAP = SHELF_TOP - 0.6
  // The case's middle, and its outline, in this frame.
  const mid: Pt = [back(0.775), BK[1] + (CAP + FLOOR) / 2]
  const x0 = back(2.0)
  const x1 = back(-0.45)
  const y0 = BK[1] + CAP - 0.065
  const y1 = BK[1] + FLOOR
  // Deepest first.
  for (const room of [...PASSING].sort((a, b) => b.at - a.at)) {
    // Once he is through it, it goes on past him at its own pace, out of the frame, whatever the dive is doing.
    const through = room.at + dv
    const since = T - room.hit
    const rel = since <= 0 ? through : Math.min(through, -since * 2.2)
    if (rel > 3.2 || since > 0.5) continue
    const a = 1 - smooth(rel, 1.7, 2.8)
    if (a <= 0.004) continue
    const sc = depthScale(rel)
    // Centred on him as it goes round him, at its own depth toward the one point.
    const g: Pt = [approachX.at(room.hit), approachY.at(room.hit)]
    p.push()
    p.translate(X(VP[0]), X(VP[1]))
    p.scale(sc)
    p.translate(-X(VP[0]), -X(VP[1]))
    p.translate(X(g[0]), X(g[1]))
    // He goes through it: on the hit it opens round him, as the dark did, and what is left of it goes out past the frame.
    // Solid to its edge, so the next room is seen through the opening and nowhere else.
    const hole = since <= 0 ? 0 : (0.24 + since + 38 * since * since) / sc
    const him: Pt = [VP[0] + (approachX.at(T) - VP[0]) / sc - g[0], VP[1] + (approachY.at(T) - VP[1]) / sc - g[1]]
    ctx.save()
    if (hole > 0) {
      ctx.beginPath()
      ctx.rect(X(-6), X(-6), X(12), X(12))
      ctx.moveTo(X(him[0] + hole), X(him[1]))
      ctx.arc(X(him[0]), X(him[1]), X(hole), 0, TAU)
      ctx.clip('evenodd')
    }
    p.rotate(room.turn)
    p.translate(-X(mid[0]), -X(mid[1]))
    // The room itself, solid from the first we see of it: it comes up out of the dark, not through it.
    ctx.globalAlpha = 1 - smooth(rel, 2.5, 2.8)
    p.noStroke()
    p.fill(VOID.bg)
    p.rect(X((x0 + x1) / 2), X((y0 + y1) / 2), X(x1 - x0 + 0.04), X(y1 - y0 + 0.04))
    ctx.globalAlpha = a
    drawCaseBack(p, c, T, room.look)
    ctx.restore()
    // The edge of the opening rings.
    const ringing = room.ring * (hole > 0 ? 1 - smooth(hole * sc, 1, 1.9) : 0)
    if (ringing > 0.01) {
      ctx.strokeStyle = rgba(THREAD, ringing)
      ctx.lineWidth = Math.max(1, X(0.035 / sc))
      ctx.beginPath()
      ctx.arc(X(him[0]), X(him[1]), X(hole), 0, TAU)
      ctx.stroke()
    }
    p.pop()
  }
}

/**
 * Murph, seen from the tesseract: through the top row of her case, low behind the books, her bed across the room and
 * her in it, as the opening has her at dawn. The books hide her until he pushes them; she is asleep until the first
 * one goes, and it wakes her with the same start (up off the pillow and down) that it does in the opening; then she
 * lies watching the rest go, and the watch. Drawn in the shelf's frame, mirrored, a little smaller for the distance,
 * and seen over the top board (the bed's frame below its edge).
 */
function murphBeyond(p: p5, c: Ctx, T: number): void {
  const { k } = c
  const X = (v: number) => v * k
  const ink = FARM.ink
  const w = c.weight * 0.7
  const far = 0.8
  // The top of her quilt, just over the top board: the bed stands across the room, its frame and legs out of sight
  // below the board's edge (clipped to the row's opening), so it reads as seen through the shelf, not stood on it.
  const top = SHELF_TOP - 0.075
  const x0 = 0.12
  const x1 = 1.3
  const px = 0.36
  const ctx = p.drawingContext as CanvasRenderingContext2D
  ctx.save()
  ctx.beginPath()
  ctx.rect(X(-0.45), X(SHELF_TOP - 0.6), X(2.45), X(0.6))
  ctx.clip()
  solid(p, ink, w, DUST.bone)
  p.rect(X((x0 + x1) / 2), X(top + 0.06), X(x1 - x0 - 0.02), X(0.1), X(0.01))
  solid(p, ink, w, mixHex(DUST.teal, DUST.light, 0.15))
  p.rect(X((px + 0.12 + x1) / 2), X(top + 0.03), X(x1 - px - 0.14), X(0.07), X(0.01))
  solid(p, ink, w, mixHex(DUST.denim, DUST.bone, 0.62))
  p.rect(X(px), X(top - 0.01), X(0.24), X(0.05), X(0.02))
  // Her: asleep; the start on the first book; then still, watching.
  const r = R * MURPH_SMALL * far
  const k0 = T - PUSHES[0]
  const start = k0 > 0 && k0 < 0.32 ? 0.06 * Math.sin((Math.PI * k0) / 0.32) : 0
  const turn = 0.03 * smooth(T, PUSHES[0] + 0.3, PUSHES[0] + 0.8)
  solid(p, ink, w, MURPH_YOUNG)
  p.circle(X(px + turn), X(top - 0.035 - r - start), X(2 * r))
  ctx.restore()
}

/** A book seen from behind: the page block, pale, between two edges of its cover. */
function backOfBook(p: p5, c: Ctx, x: number, foot: number, w: number, h: number, color: string, ink: string): void {
  const { k } = c
  if (h <= 0.004) return
  const X = (v: number) => v * k
  solid(p, ink, c.weight * 0.55, mixHex(color, ink, 0.62))
  p.rect(X(x), X(foot - h / 2), X(w), X(h), X(0.006))
  p.noStroke()
  p.fill(mixHex(DUST.bone, ink, 0.5))
  const ih = Math.max(0, h - 0.035)
  if (ih > 0.01) p.rect(X(x), X(foot - h / 2), X(Math.max(0.01, w - 0.03)), X(ih))
}

/* ------------------------------------------------------------------ over the ball */

function drawOver(p: p5, s: GargState, c: Ctx): void {
  const T = s.begin + c.t
  const { k } = c
  const X = (v: number) => v * k
  if (T < HORIZON) {
    drawJaws(p, c, T)
    // Behind the hole, the dark and the near side of the disk stand in front of the ball and the claw.
    if (behindAt(T)) {
      holeSolid(p, c, T, 'before')
      drawTars(p, c, T)
    }
    return
  }
  const room = roomAt(T)
  const ctx = p.drawingContext as CanvasRenderingContext2D
  if (room > 0.002 && roomShows(T) > 0.002) {
    // The room's front (the dumbwaiter's wall, the toy), and its night: inside the opening while it opens.
    ctx.save()
    ctx.globalAlpha *= roomShows(T)
    if (T < IN_BED + 0.1) {
      ctx.beginPath()
      ctx.arc(X(OPENING[0]), X(OPENING[1]), X(openAt(T)), 0, TAU)
      ctx.clip()
    }
    p.push()
    p.translate(X(EXIT[0]), X(EXIT[1]))
    overRoom(p, farm(c), T - ACT2)
    nightOver(p, farm(c), 1)
    p.pop()
    ctx.restore()
    // (Outside the clip, and lapping its edge: inside it, the clip's own soft edge left a hairline of the room all round.)
    featherOpening(p, c, T)
  }
}
