import { outline, solid } from '../../../../../src/core/draw'
import { easeOutCubic } from '../../../../../src/core/ease'
import { R, ROLL, definePiece, laneAt, over, rail, ramp, roll, wait, type Lane } from '../../parts'

/**
 * A paddle wheel hung over the line with one blade down in the ball's way.
 * The ball shoulders it going past and has the blade on its nose the whole
 * way under the axle, the next one dropping in behind it, like a turnstile;
 * let go, the wheel runs on and coasts to rest with a blade down again. A
 * relay: nothing waits, something turns, the rhythm gets a beat.
 *
 * The wheel is small and its axle high, so that a blade reaches the ball
 * and the next one clears it: four long ones on a low axle had the ball
 * between two of them at once, and it went through both.
 */
const HUB = -0.25
const BLADE = 0.21
const THICK = 0.075
const MEET = -0.05
/** Past here the ball is out from under the wheel, and the wheel is its own. */
const CLEAR = 0.17
/** The wheel comes to rest three notches on. */
const REST = (Math.PI * 3) / 2

/**
 * How far round the wheel is with a blade on the nose of a ball at `x`:
 * where the ball stands from the axle, and as much again as half the ball
 * takes up of the circle the blades' tips go round.
 */
function pushed(x: number): number {
  const d = Math.hypot(x, HUB)
  const half = Math.acos(Math.min(1, (BLADE * BLADE + d * d - R * R) / (2 * BLADE * d))) + THICK / 2 / BLADE
  return Math.max(0, Math.atan2(x, -HUB) + half)
}

const LANE: Lane = {
  segs: [roll([-0.5, 0], [MEET, 0], ROLL), wait([MEET, 0], 0.06), ramp([MEET, 0], [0.5, 0], ROLL * 1.1, ROLL)],
  fire: (0.5 + MEET) / ROLL,
}
/** When the ball is clear of the wheel, how far round it has pushed it, and how fast it is going then. */
const T_CLEAR = LANE.fire + 0.06 + (CLEAR - MEET) / (ROLL * 1.09)
const LET_GO = pushed(CLEAR)
const RATE = (LET_GO - pushed(laneAt(LANE, T_CLEAR - 0.02).x)) / 0.02
/** It coasts, slowing evenly to nothing: a cubic ease that sets off at the rate it was let go at. */
const COAST = (3 * (REST - LET_GO)) / RATE

/** How far round the wheel is at `t`. */
const turnedAt = (t: number): number =>
  t < T_CLEAR ? pushed(laneAt(LANE, t).x) : LET_GO + (REST - LET_GO) * easeOutCubic(over(t, T_CLEAR, T_CLEAR + COAST))

export const paddle = definePiece<{ color: string }>({
  name: 'paddle',
  weight: 0.9,
  place: ({ color, fits }) => {
    if (!fits([[0, 0]], [1, 0])) return null
    return { cells: [[0, 0]], exit: { at: [1, 0], dir: 1 }, lane: LANE, state: { color } }
  },
  draw: (p, s, { k, t, ink, weight }) => {
    const spin = -turnedAt(t)

    // The stand: a post behind the rail with an arm out to the axle.
    outline(p, ink, weight)
    p.line(-0.4 * k, 0.5 * k, -0.4 * k, HUB * k)
    p.line(-0.46 * k, 0.5 * k, -0.34 * k, 0.5 * k)
    p.line(-0.4 * k, HUB * k, 0, HUB * k)

    p.push()
    p.translate(0, HUB * k)
    p.rotate(spin + Math.PI / 2)
    for (let i = 0; i < 4; i++) {
      solid(p, ink, weight, s.color)
      p.rect((BLADE / 2) * k, 0, BLADE * k, THICK * k, 0.015 * k)
      p.rotate(Math.PI / 2)
    }
    p.pop()
    solid(p, ink, weight, s.color)
    p.circle(0, HUB * k, 0.12 * k)
    p.fill(ink)
    p.noStroke()
    p.circle(0, HUB * k, 0.04 * k)

    // No motion arc round it as it spins: the blades going round are the motion.

    // Rail last so the wheel sits on it, not in a hole through it.
    rail(p, k, ink, weight, -0.5, 0.5)
  },
})
