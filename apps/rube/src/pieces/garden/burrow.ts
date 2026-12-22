import { outline, solid } from '../../../../../src/core/draw'
import { easeOutCubic } from '../../../../../src/core/ease'
import { FLOOR, ROLL, definePiece, fly, over, rail, ramp, roll, type Lane, type PieceCtx, type Pt } from '../../parts'
import { tuft } from './green'

/**
 * A mole's tunnel. The path ends at a hole in the ground; the ball rolls
 * over the near lip at its own pace, meets the far wall of the hole and
 * drops in and is gone. On the path a floor below there is a low hump of
 * earth, and it heaves: something is coming up under it, and it swells to
 * a molehill, and the ball pops up out of the top, clears the hill's foot,
 * lands on the rail, and rolls on, or back the way it came. The mole puts
 * its nose out after to see what that was.
 *
 * The hill is all that tells the trip. A dotted tunnel with a ridge of
 * earth sliding down it was drawn through the open air between the floors.
 *
 * The molehill stands in front of the ball: it comes up *through* the
 * hole in the top, not out of thin air in front of the mound.
 */
export interface BurrowState {
  color: string
  turn: 1 | -1
}

const HOLE = -0.16
/** The hole's half-width: the ball tips in over the near lip and drops at the far wall. */
const LIP = 0.15
/** Over the lip, falling from level, until its front meets the far wall. */
const OVER = fly([HOLE - LIP, 0], [HOLE, 0.1], LIP / ROLL, 0.1 / 4)
/** Down the hole from there, with the fall it already has. */
const DIVE = ramp([HOLE, 0.1], [HOLE + 0.02, 0.4], (2 * 0.1) / OVER.dur, 5.5)
/** When the ball is out of sight in the tunnel. */
const T_IN = (0.5 + HOLE - LIP) / ROLL + OVER.dur + DIVE.dur
const TUNNEL = 0.42
const PAUSE = 0.12
const FIRE = T_IN + TUNNEL + PAUSE
const HILL = 1 + FLOOR
/** The mound's half-width at its foot, and the height of its crown above the path. */
const FOOT = 0.28
const CROWN = 0.3
/** Where the ball lands: past the foot, on the rail out. */
const LAND = FOOT + 0.14
const POP = 0.3
/** How high the hump stands before anything has come up under it, against the hill it makes. */
const HUMP = 0.4

/** How high the hill stands, against its full height, `t` seconds in: up in three heaves as the ball comes, and settling a little once it has gone. */
function heaved(t: number): number {
  const f = over(t, T_IN, FIRE)
  const up = (Math.floor(f * 3) + easeOutCubic((f * 3) % 1)) / 3
  const since = t - FIRE
  return HUMP + (1 - HUMP) * Math.min(1, up) + (since > 0 ? 0.12 * Math.exp(-since * 7) * Math.sin(since * 26) : 0)
}

export const burrow = definePiece<BurrowState>({
  name: 'burrow',
  weight: 1,
  flight: true,
  place: ({ rng, color, fits }) => {
    for (const turn of rng.shuffle([1, -1] as const)) {
      const cells: Pt[] = [
        [0, 0],
        [0, 1],
      ]
      if (!fits(cells, [turn, 1])) continue
      const lane: Lane = {
        segs: [
          roll([-0.5, 0], [HOLE - LIP, 0], ROLL),
          OVER,
          DIVE,
          { from: [HOLE + 0.02, 0.4], to: [0, 0.95], dur: TUNNEL, hidden: true },
          { from: [0, 0.95], to: [0, 0.95], dur: PAUSE, hidden: true },
          // Up out of the crown and over the foot: the peak clears the mound by a ball.
          fly([0, 0.95], [turn * LAND, 1], POP, 0.36),
          ramp([turn * LAND, 1], [turn * 0.5, 1], 2.0, ROLL),
        ],
        fire: FIRE,
      }
      return { cells, exit: { at: [turn, 1], dir: turn }, lane, state: { color, turn } }
    }
    return null
  },
  draw: (p, s, { k, ink, weight }) => {
    const { turn } = s

    // The upper path to the hole, and the ground it sits in.
    rail(p, k, ink, weight, -0.5, HOLE - LIP)
    outline(p, ink, weight)
    p.line((HOLE - LIP) * k, FLOOR * k, (HOLE - LIP) * k, 0.5 * k)
    p.line((HOLE + LIP) * k, FLOOR * k, (HOLE + LIP) * k, 0.5 * k)
    p.line((HOLE + LIP) * k, FLOOR * k, 0.5 * k, FLOOR * k)
    p.line(-0.5 * k, 0.5 * k, 0.5 * k, 0.5 * k)
    tuft(p, k, ink, weight, 0.3, FLOOR, 0.1, 0.02)
    // The hole: a dark mouth in the path, with a lip of dirt.
    solid(p, ink, weight, ink)
    p.ellipse(HOLE * k, (FLOOR + 0.03) * k, 0.3 * k, 0.1 * k)
    solid(p, ink, weight, s.color)
    for (const dx of [-0.18, 0.18]) p.ellipse((HOLE + dx) * k, (FLOOR + 0.01) * k, 0.08 * k, 0.05 * k)
    // The lower path either side of the molehill, and the ground under it.
    rail(p, k, ink, weight, turn * 0.2, turn * 0.5, HILL)
    outline(p, ink, weight)
    p.line(-turn * 0.5 * k, HILL * k, -turn * 0.22 * k, HILL * k)
    p.line(-0.5 * k, 1.5 * k, 0.5 * k, 1.5 * k)
  },
  over: (p, s, c: PieceCtx) => {
    const { k, t, since, ink, bg, weight } = c
    const nose = since > 0.8 ? easeOutCubic(over(since, 0.8, 1.3)) * (1 - over(since, 3, 3.6)) : 0
    // Under the hole's mouth the shaft is earth seen from the front: the ball
    // sinks into the mouth's near rim and is out of sight before it is gone,
    // and the ridge comes out from under it, rather than either popping.
    const mouth = FLOOR + 0.03
    p.noStroke()
    p.fill(bg)
    p.rect(HOLE * k, ((mouth + 0.5) / 2) * k - weight / 4, 2 * LIP * k - weight, (0.5 - mouth) * k - weight / 2)
    solid(p, ink, weight, ink)
    p.arc(HOLE * k, mouth * k, 0.3 * k, 0.1 * k, 0, Math.PI, p.CHORD)
    // The molehill, in front of the ball, and the hole that opens in its crown as the ball comes up through it.
    const crown = CROWN * heaved(t)
    solid(p, ink, weight, s.color)
    p.beginShape()
    p.vertex(-FOOT * k, HILL * k)
    p.bezierVertex(-0.2 * k, (HILL - crown * 0.8) * k, -0.08 * k, (HILL - crown) * k, 0, (HILL - crown) * k)
    p.bezierVertex(0.08 * k, (HILL - crown) * k, 0.2 * k, (HILL - crown * 0.8) * k, FOOT * k, HILL * k)
    p.endShape(p.CLOSE)
    const hole = over(since, -0.05, 0.03)
    p.fill(ink)
    p.noStroke()
    if (hole > 0) p.ellipse(0, (HILL - crown + 0.01) * k, 0.16 * hole * k, 0.05 * hole * k)
    // The mole, up out of the hole in the hill after the ball has gone, its
    // snout the way it went: dark, so it is not one more lump of the hill.
    // What is still down the hole is not drawn over the hill's face.
    if (nose > 0.02) {
      p.push()
      const ctx = p.drawingContext as CanvasRenderingContext2D
      ctx.beginPath()
      ctx.rect(-0.3 * k, (HILL - CROWN - 0.3) * k, 0.6 * k, 0.31 * k)
      ctx.clip()
      p.translate(0, (HILL - CROWN + 0.13 - 0.18 * nose) * k)
      p.scale(s.turn, 1)
      solid(p, ink, weight, ink)
      p.ellipse(0, 0, 0.13 * k, 0.18 * k)
      p.triangle(0.02 * k, -0.07 * k, 0.1 * k, -0.005 * k, 0.02 * k, 0.06 * k)
      solid(p, ink, weight * 0.8, s.color)
      p.circle(0.1 * k, -0.008 * k, 0.055 * k)
      p.noStroke()
      p.fill(bg)
      p.circle(0.03 * k, -0.045 * k, 0.026 * k)
      p.pop()
    }
  },
})
