import { outline, solid } from '../../../../../src/core/draw'
import { FAST, R, ROLL, definePiece, flick, over, rail, ramp, roll, type Lane } from '../../parts'
import { litColor, score } from './neon'

/**
 * A pop bumper: a mushroom on a post beside the lane, its skirt out over
 * the ball's line. The ball's front clips the skirt's rim going by; the cap
 * slams down that instant, its body lights up, and the kick sends the
 * ball on faster than it came, with fifty points popping off the top.
 * The cap rides back up and the light dies down.
 */
const SKIRT = 0.2
/** The ball's centre when its front edge meets the skirt's rim. */
const HIT = -SKIRT - R
const CAP_Y = -0.3
const T_HIT = (0.5 + HIT) / ROLL

export const bumper = definePiece<{ color: string }>({
  name: 'bumper',
  points: 50,
  weight: 1.1,
  place: ({ color, fits }) => {
    if (!fits([[0, 0]], [1, 0])) return null
    const lane: Lane = {
      segs: [roll([-0.5, 0], [HIT, 0], ROLL), ramp([HIT, 0], [0.3, 0], ROLL, FAST), ramp([0.3, 0], [0.5, 0], FAST, ROLL)],
      fire: T_HIT,
    }
    return { cells: [[0, 0]], exit: { at: [1, 0], dir: 1 }, lane, state: { color } }
  },
  draw: (p, s, { k, since, ink, bg, weight }) => {
    const slam = since < 0 ? 0 : flick(since, 0.04, 0.1, 0.5)
    const lit = since < 0 ? 0 : 1 - over(since, 0.2, 0.9)
    const capY = CAP_Y + 0.06 * slam

    rail(p, k, ink, weight, -0.5, 0.5)
    // The post from the floor up through the skirt to the cap.
    outline(p, ink, weight)
    p.line(0, 0.5 * k, 0, capY * k)
    p.line(-0.08 * k, 0.5 * k, 0.08 * k, 0.5 * k)
    // The body: the skirt at the ball's height and the drum up from it into the cap, both in the colour when lit. The
    // cap comes down over the drum. With a bare wire and a bulb between them, cap and skirt were two things in the air.
    solid(p, ink, weight, litColor(bg, s.color, lit))
    p.ellipse(0, -0.02 * k, SKIRT * 2 * k, 0.12 * k)
    p.quad(-0.09 * k, capY * k, 0.09 * k, capY * k, 0.12 * k, -0.03 * k, -0.12 * k, -0.03 * k)
    // The cap: a dome with a rim, slammed down on the hit.
    solid(p, ink, weight, s.color)
    p.arc(0, capY * k, 0.36 * k, 0.24 * k, Math.PI, Math.PI * 2, p.CHORD)
    p.rect(0, (capY + 0.02) * k, 0.4 * k, 0.05 * k, 0.01 * k)
  },
  scores: (p, s, { k, since, bg }) => score(p, k, s.color, bg, 0, CAP_Y - 0.18, '+50', since),
})
