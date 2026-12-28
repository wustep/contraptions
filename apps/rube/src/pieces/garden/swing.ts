import { outline, solid } from '../../../../../src/core/draw'
import { easeInOutSine, easeOutQuad, lerp } from '../../../../../src/core/ease'
import { FLOOR, R, ROLL, arrive, arriveAt, definePiece, fly, gallows, laneAt, over, post, rail, ramp, trace, wait, type Lane, type Pt } from '../../parts'
import { soil, tuft } from './green'

/**
 * A garden swing: a plank seat on two ropes, each from its own ring on a
 * bough that reaches out over a two-cell gap from a post on the far side,
 * hung high and short so the seat clears the grass. The swing hangs pulled back,
 * its seat level at the path's end and hooked to the last stake. The ball
 * rolls onto the seat and stops; the seat dips under it and the hook slips
 * — and the swing goes: down through the bottom of its arc, low over the
 * ground, and up the far side, until the seat's front edge meets a stop on
 * the far post. The seat tips forward over the stop and pitches the ball
 * off its front onto the far path. The swing falls back, swings, and hangs
 * itself still over the gap.
 *
 * The seat rides the ropes' angle — level while it is hooked, square to
 * the ropes once it swings — and the ball's lane is the seat's top under
 * it, from the dip to the tip.
 */
/** The bough's height under the cell's roof and the ropes' length: short enough that the seat clears the grass at the bottom of its arc. */
const BOUGH = -0.47
const L = 0.85
/** Half the seat's length, how far above its top a ball's centre rides, and the plank's thickness. */
const SEAT = 0.15
const TH = 0.04
const PLANK = 0.07
/** The ropes' two rings on the bough stand this far either side of the pivot. */
const RINGS = 0.06
/** Pulled back until the seat is level with the path's end, and where the stop on the far post meets it. */
const A0 = -Math.acos((FLOOR + 0.02 - BOUGH) / L)
const A_STOP = (34 / 180) * Math.PI
/** The seat's middle when it is hooked back, and the pivot over the gap that puts it there. */
const BACK = -0.08
const PIVOT: Pt = [BACK - L * Math.sin(A0), BOUGH]
const G = 15.5
const OMEGA = Math.sqrt(G / L)
/** The dip that slips the hook, the tip over the stop, and the far post. */
const DIP = 0.12
const TIP = 0.12
const TIPPED = -(16 / 180) * Math.PI
const POST_X = 1.25
const LAND: Pt = [1.35, 0]

const HANG0: Pt = [PIVOT[0] + L * Math.sin(A0), PIVOT[1] + L * Math.cos(A0)]
const ARRIVE = arriveAt(HANG0[0])
const FIRE = ARRIVE + DIP
/** When the seat meets the stop: the pendulum from A0 has come round to A_STOP. */
const T_STOP = FIRE + Math.acos(-A_STOP / -A0) / OMEGA
const T_TIPPED = T_STOP + TIP
/** The swing's speed at the stop, and what the stop gives back. */
const RATE_STOP = -A0 * OMEGA * Math.sin((T_STOP - FIRE) * OMEGA)
const REBOUND = -0.35 * RATE_STOP

interface Pose {
  /** The ropes' angle from straight down, forward positive. */
  a: number
  /** The seat's tilt: forward is (cos tilt, -sin tilt). */
  tilt: number
  /** The middle of the seat's top. */
  c: Pt
}

const hang = (a: number): Pt => [PIVOT[0] + L * Math.sin(a), PIVOT[1] + L * Math.cos(a)]
/** Where the seat's front edge is at the stop. */
const STOP: Pt = (() => {
  const c = hang(A_STOP)
  return [c[0] + SEAT * Math.cos(A_STOP), c[1] - SEAT * Math.sin(A_STOP)]
})()

/** How far the tipped seat's middle is from where the ropes alone would hang it. */
const OFF_ROPES: Pt = [STOP[0] - SEAT * Math.cos(TIPPED) - hang(A_STOP)[0], STOP[1] + SEAT * Math.sin(TIPPED) - hang(A_STOP)[1]]

function poseAt(t: number): Pose {
  if (t < FIRE) {
    const dip = t > ARRIVE ? 0.02 * easeOutQuad(over(t, ARRIVE, FIRE)) : 0
    return { a: A0, tilt: 0, c: [HANG0[0], HANG0[1] + dip] }
  }
  if (t < T_STOP) {
    const tau = t - FIRE
    const a = A0 * Math.cos(OMEGA * tau)
    // The seat comes square to the ropes as the swing gets going.
    const tilt = lerp(0, a, easeInOutSine(over(tau, 0, 0.2)))
    return { a, tilt, c: hang(a) }
  }
  if (t < T_TIPPED) {
    // Tipping over the stop: the front edge held, the seat turning forward about it.
    const tilt = lerp(A_STOP, TIPPED, easeOutQuad(over(t, T_STOP, T_TIPPED)))
    return { a: A_STOP, tilt, c: [STOP[0] - SEAT * Math.cos(tilt), STOP[1] + SEAT * Math.sin(tilt)] }
  }
  // Falling back off the stop: a pendulum from the stop's angle with what the stop gave back, dying away.
  const tau = t - T_TIPPED
  const a = Math.exp(-tau * 0.55) * (A_STOP * Math.cos(OMEGA * tau) + (REBOUND / OMEGA) * Math.sin(OMEGA * tau))
  const home = easeInOutSine(over(tau, 0, 0.35))
  // It comes off the stop from where it was tipped to, and drops square into its ropes on the way down: put back on
  // them at once, the seat jumped a third of its own length in a frame.
  const [hx, hy] = hang(a)
  return { a, tilt: lerp(TIPPED, a, home), c: [hx + OFF_ROPES[0] * (1 - home), hy + OFF_ROPES[1] * (1 - home)] }
}

/** The ball on the seat: over its middle, off it along its normal; sliding forward as it tips. */
function ballAt(t: number): Pt {
  const { tilt, c } = poseAt(t)
  const slide = t > T_STOP ? 0.11 * easeOutQuad(over(t, T_STOP, T_TIPPED)) : 0
  const up = R + TH / 2
  return [c[0] + slide * Math.cos(tilt) - up * Math.sin(tilt), c[1] - slide * Math.sin(tilt) - up * Math.cos(tilt)]
}

const LANE: Lane = (() => {
  const seat0 = ballAt(ARRIVE - 0.01)
  const ride = [...trace(ballAt, ARRIVE, FIRE, 4), ...trace(ballAt, FIRE, T_STOP, 24), ...trace(ballAt, T_STOP, T_STOP + TIP * 0.7, 5)]
  const go = ride[ride.length - 1].to
  return {
    segs: [...arrive([-0.5, 0], [seat0[0], 0]), wait([seat0[0], 0], 0.001), ...ride, fly(go, LAND, 0.15, 0.08), fly(LAND, [LAND[0] + 0.03, 0], 0.03, 0.006), ramp([LAND[0] + 0.03, 0], [1.5, 0], 1.8, ROLL)],
    fire: FIRE,
  }
})()

export const swing = definePiece<{ color: string }>({
  name: 'swing',
  weight: 1,
  flight: true,
  place: ({ color, fits }) => {
    const cells: Pt[] = [
      [0, 0],
      [1, 0],
    ]
    if (!fits(cells, [2, 0])) return null
    return { cells, exit: { at: [2, 0], dir: 1 }, lane: LANE, state: { color } }
  },
  draw: (p, s, { k, t, since, ink, bg, weight }) => {
    const { tilt, c } = poseAt(t)
    // While it dips, the seat is where the ball's lane has it: under the ball.
    if (t > ARRIVE && t < FIRE) c[1] = laneAt(LANE, t).y + R + TH / 2
    const railEnd = HANG0[0] - SEAT - 0.02

    // The path in to its last stake, the ground under the gap, and the path out from the far post.
    rail(p, k, ink, weight, -0.5, railEnd)
    post(p, k, ink, weight, railEnd)
    rail(p, k, ink, weight, POST_X - 0.03, 1.5)
    soil(p, k, ink, weight, -0.5, 1.5)
    // A tall tuft out from under the swing: right under the bottom of its arc, the seat swept through it and hung in it.
    tuft(p, k, ink, weight, 0.98, 0.5, 0.11, 0.02)
    // The bough out over the gap from the far post, and the stop on the post's near face.
    gallows(p, k, ink, weight, PIVOT[0] - RINGS - 0.1, POST_X + 0.02, POST_X, BOUGH)
    solid(p, ink, weight, bg)
    p.rect(((STOP[0] + POST_X) / 2) * k, (STOP[1] + 0.02) * k, (POST_X - STOP[0] + 0.02) * k, 0.05 * k, 0.01 * k)
    // The hook on the stake that held the swing back; it stays there once the seat has slipped it.
    outline(p, ink, weight)
    p.noFill()
    const hookX = railEnd + 0.02
    p.arc(hookX * k, (FLOOR + 0.07) * k, 0.06 * k, 0.06 * k, -Math.PI / 2, Math.PI / 2)
    if (since < 0) p.line((hookX + 0.03) * k, (FLOOR + 0.07) * k, (c[0] - SEAT) * k, (c[1] + PLANK / 2) * k)

    // The two ropes, each from its ring on the bough to its end of the seat, and the seat: a plank with a lip at its front.
    const fx = Math.cos(tilt)
    const fy = -Math.sin(tilt)
    outline(p, ink, weight * 0.9)
    for (const side of [-1, 1]) {
      p.line((PIVOT[0] + side * RINGS) * k, BOUGH * k, (c[0] + side * (SEAT - 0.02) * fx) * k, (c[1] + side * (SEAT - 0.02) * fy) * k)
    }
    p.push()
    p.translate(c[0] * k, c[1] * k)
    p.rotate(-tilt)
    solid(p, ink, weight, s.color)
    p.rect(0, (PLANK / 2) * k, SEAT * 2 * k, PLANK * k, 0.015 * k)
    p.rect((SEAT - 0.02) * k, -0.015 * k, 0.03 * k, 0.045 * k, 0.008 * k)
    p.pop()
    // The ropes' rings on the bough.
    solid(p, ink, weight, bg)
    for (const side of [-1, 1]) p.circle((PIVOT[0] + side * RINGS) * k, BOUGH * k, 0.04 * k)
  },
})
