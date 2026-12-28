import { outline, solid } from '../../../../../src/core/draw'
import { easeInOutSine } from '../../../../../src/core/ease'
import { FAST, FLOOR, R, ROLL, definePiece, laneAt, over, rail, ramp, roll, wait, type Lane, type Pt } from '../../parts'
import { drop, gardenWater } from './green'

/**
 * A watering can on a pin over the path. A tongue in the rail is tied by a
 * cord to the foot of the can's spout; the ball rolls onto the tongue and
 * on into a dip under the rose, the cord pulls the spout down, and a shower
 * comes down on the ball and washes it on its way faster than it came. The
 * can empties, and rights itself slowly, the tongue coming up with it; and
 * there is a puddle after.
 */
const TONGUE = -0.2
const DIP = 0.02
const T_TONGUE = (0.5 + TONGUE) / ROLL
const T_DIP = T_TONGUE + (DIP - TONGUE) / ((ROLL + 0) / 2)
const POUR = 0.22
const FIRE = T_DIP + POUR

/** The pin the can hangs on, through the middle of its body, and how far over it goes. */
const PIN: Pt = [-0.235, -0.37]
const TIPPED = 0.62
/** The can, from its pin: half its body's width at the foot and at the brim, half its height; its spout, from the foot of the body to the rose. */
const FOOT_W = 0.115
const BRIM_W = 0.095
const HALF_H = 0.1
const SPOUT0: Pt = [0.09, 0.06]
const ROSE: Pt = [0.26, -0.02]
const SPOUT_A = Math.atan2(ROSE[1] - SPOUT0[1], ROSE[0] - SPOUT0[0])
/** How a drop leaves the rose, and the garden's pull on it. */
const THROW = 0.5
const G = 11
const LIFE = 0.26

const LANE: Lane = {
  segs: [
    roll([-0.5, 0], [TONGUE, 0], ROLL),
    ramp([TONGUE, 0], [DIP, 0], ROLL, 0),
    wait([DIP, 0], POUR),
    ramp([DIP, 0], [0.3, 0], 0, FAST),
    ramp([0.3, 0], [0.5, 0], FAST, ROLL),
  ],
  fire: FIRE,
}

export const wateringcan = definePiece<{ color: string }>({
  name: 'wateringcan',
  weight: 1,
  place: ({ color, fits }) => {
    if (!fits([[0, 0]], [1, 0])) return null
    return { cells: [[0, 0]], exit: { at: [1, 0], dir: 1 }, lane: LANE, state: { color } }
  },
  draw: (p, s, { k, t, since, ink, bg, weight, theme, color }) => {
    const wet = gardenWater(theme, color)
    // The tongue goes down under the ball and the cord brings the spout down with it: one motion, there and back.
    const tip = tipAt(t)
    const pressed = tip / TIPPED

    // The puddle the shower leaves in the dip: water lying on the path, under the rail's line.
    if (since > 0.1) {
      const g = over(since, 0.1, 0.9)
      p.noStroke()
      p.fill(wet)
      p.arc(DIP * k, (FLOOR + 0.02) * k, (0.1 + 0.2 * g) * k, (0.06 + 0.05 * g) * k, Math.PI, Math.PI * 2, p.CHORD)
    }

    // The rail with the dip under the rose, and the tongue in it.
    rail(p, k, ink, weight, -0.5, TONGUE - 0.08)
    outline(p, ink, weight)
    p.line((TONGUE + 0.08) * k, FLOOR * k, (DIP - 0.08) * k, FLOOR * k)
    p.line((DIP - 0.08) * k, FLOOR * k, (DIP - 0.03) * k, (FLOOR + 0.02) * k)
    p.line((DIP - 0.03) * k, (FLOOR + 0.02) * k, (DIP + 0.03) * k, (FLOOR + 0.02) * k)
    p.line((DIP + 0.03) * k, (FLOOR + 0.02) * k, (DIP + 0.08) * k, FLOOR * k)
    rail(p, k, ink, weight, DIP + 0.08, 0.5)
    const down = 0.35 * pressed
    p.push()
    p.translate((TONGUE - 0.08) * k, FLOOR * k)
    p.rotate(down)
    solid(p, ink, weight, s.color)
    p.rect(0.08 * k, 0, 0.16 * k, 0.03 * k)
    p.pop()
    // The bracket: a post behind the rail, and an arm out to the pin.
    outline(p, ink, weight)
    p.line(-0.45 * k, 0.5 * k, -0.45 * k, PIN[1] * k)
    p.line(-0.5 * k, 0.5 * k, -0.39 * k, 0.5 * k)
    p.line(-0.45 * k, PIN[1] * k, PIN[0] * k, PIN[1] * k)
    // The cord: from the tongue's end straight up to the foot of the spout.
    const tied = onCan(SPOUT0, tip)
    outline(p, ink, weight * 0.7)
    p.line((TONGUE - 0.08 + 0.15 * Math.cos(down)) * k, (FLOOR + 0.15 * Math.sin(down)) * k, tied[0] * k, tied[1] * k)

    // The shower: drops out of the rose while the can is over far enough to pour, each from where the rose was when
    // it left, falling faster all the way, until it meets the ball or the path.
    const ball = laneAt(LANE, t)
    for (let i = 0; i < 9; i++) {
      const f = ((t / LIFE + i / 9) % 1 + 1) % 1
      const age = f * LIFE
      const then = tipAt(t - age)
      if (then < 0.62 * TIPPED) continue
      const side = ((i * 2) % 3) - 1
      const from = onCan([ROSE[0] + 0.02, ROSE[1] + side * 0.03], then)
      const a = SPOUT_A + then
      const x = from[0] + Math.cos(a) * THROW * age + side * 0.1 * age
      const y = from[1] + Math.sin(a) * THROW * age + 0.5 * G * age * age
      if (y > FLOOR - 0.01 || Math.hypot(x - ball.x, y - ball.y) < R) continue
      drop(p, k, wet, x, y, 0.019)
    }

    // The can, tipping on its pin: a loop of a handle at its back, the spout and its rose, the body, and the pin.
    p.push()
    p.translate(PIN[0] * k, PIN[1] * k)
    p.rotate(tip)
    outline(p, ink, weight)
    p.noFill()
    p.arc(-BRIM_W * k, -0.005 * k, 0.15 * k, 0.15 * k, Math.PI * 0.5, Math.PI * 1.5)
    solid(p, ink, weight, s.color)
    p.quad(SPOUT0[0] * k, (SPOUT0[1] - 0.035) * k, ROSE[0] * k, (ROSE[1] - 0.018) * k, ROSE[0] * k, (ROSE[1] + 0.018) * k, SPOUT0[0] * k, (SPOUT0[1] + 0.025) * k)
    p.push()
    p.translate(ROSE[0] * k, ROSE[1] * k)
    p.rotate(SPOUT_A)
    p.quad(-0.02 * k, -0.018 * k, 0.035 * k, -0.055 * k, 0.035 * k, 0.055 * k, -0.02 * k, 0.018 * k)
    p.pop()
    p.quad(-BRIM_W * k, -HALF_H * k, BRIM_W * k, -HALF_H * k, FOOT_W * k, HALF_H * k, -FOOT_W * k, HALF_H * k)
    solid(p, ink, weight, bg)
    p.circle(0, 0, 0.045 * k)
    p.pop()
  },
})

/** A point on the can, from its pin, with the can `tip` over. */
function onCan([x, y]: Pt, tip: number): Pt {
  return [PIN[0] + x * Math.cos(tip) - y * Math.sin(tip), PIN[1] + x * Math.sin(tip) + y * Math.cos(tip)]
}

/** How far over the can is at piece time `t`: over with the tongue as the ball crosses it, held while it pours, back slowly. */
function tipAt(t: number): number {
  return TIPPED * easeInOutSine(over(t, T_TONGUE, T_DIP + 0.05)) * (1 - easeInOutSine(over(t - FIRE, 0.7, 2.2)))
}
