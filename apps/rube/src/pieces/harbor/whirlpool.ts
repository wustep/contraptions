import { outline } from '../../../../../src/core/draw'
import { FLOOR, R, ROLL, arcPts, catchBend, chain, definePiece, mixHex, over, rail, ramp, segTime, type Pt, type Seg } from '../../parts'
import { seaColor, water } from './sea'

/**
 * A whirlpool in a tank let into the pier. The deck stops at the rim,
 * which is level with it, and the tank is full to the brim; the ball rolls
 * onto the water and the current takes it — round the near side first, the
 * way it was already going, then round and round, a wide slow circle that
 * tightens and quickens, the funnel of the vortex drawing in under it —
 * down to the drain in the middle, through the pipe below, and out of a
 * quarter-pipe onto the deck a floor down, facing back the way it came.
 *
 * The swirl is seen a little from above, so each turn rises at the back
 * and dips at the front, and the ball never stops dead at the edge of a
 * flat ellipse: it joins the swirl moving, and leaves it moving. The tank
 * is cut open: the water stands round the funnel it has been wound into,
 * and the funnel's wall is the ball's own way down, so the ball is on the
 * water at every turn of it. The current's lines run down the funnel into
 * the drain, and there is nothing else.
 */
const RIM = 0.42
const SURFACE = 0.02
const DRAIN_Y = 0.34
/** The tank's floor, where the drain pipe leaves it. */
const TANK_FLOOR = DRAIN_Y + 0.1
const TURNS = 2.6
const ORBIT = 1.25
const ARC = 0.24
const TUBE = R
/** How much of a turn's depth shows as height: the vortex seen from a little above. */
const ASPECT = 0.1
/** Where the ball joins the swirl: on the near side short of the rim, already moving the way it came. */
const JOIN = 0.5

/** The swirl: the angle runs on from the join and quickens as the radius closes on the drain. Equal time a step. */
function swirl(): Seg[] {
  const n = 96
  const pts: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const f = i / n
    const phase = Math.PI - JOIN - Math.PI * 2 * TURNS * (0.5 * f + 0.5 * f * f * f)
    const amp = 0.3 * (1 - 0.9 * f) + 0.02
    const y = SURFACE + (DRAIN_Y - 0.08 - SURFACE) * Math.pow(f, 1.5)
    pts.push([Math.cos(phase) * amp, y + Math.sin(phase) * amp * ASPECT])
  }
  return chain(pts, ORBIT).map((seg) => ({ ...seg, dur: ORBIT / n }))
}
const speedOf = (seg: Seg) => Math.hypot(seg.to[0] - seg.from[0], seg.to[1] - seg.from[1]) / seg.dur
/**
 * The funnel's wall on one side, from the rim to the drain's edge, as `[half-width, y]`: under the ball where the
 * ball is at the side of its turn, and wide enough at the foot for it to drop through.
 */
const THROAT: Pt[] = Array.from({ length: 19 }, (_, i) => {
  const f = i / 18
  const half = RIM + (TUBE - RIM) * Math.pow(f, 0.8)
  return [half, FLOOR + (TANK_FLOOR - FLOOR) * Math.pow(f, 1.7)]
})
/** The funnel's half-width and height `f` of the way down it. */
function throatAt(f: number): Pt {
  const at = Math.min(17.999, Math.max(0, f * 18))
  const i = Math.floor(at)
  const g = at - i
  return [THROAT[i][0] + (THROAT[i + 1][0] - THROAT[i][0]) * g, THROAT[i][1] + (THROAT[i + 1][1] - THROAT[i][1]) * g]
}
/** For the drawing: how long after the fire the ball, dropping down the drain pipe, reaches the bend at its foot. */
const LAST = swirl().at(-1)!
const T_BEND = ramp(LAST.to, [0, 1 - ARC], speedOf(LAST), Math.sqrt(2 * (1 - ARC - LAST.to[1]) * 24)).dur

export const whirlpool = definePiece<{ color: string }>({
  name: 'whirlpool',
  weight: 0.9,
  place: ({ color, fits, theme, ball }) => {
    const cells: Pt[] = [
      [0, 0],
      [0, 1],
    ]
    if (!fits(cells, [-1, 1])) return null
    const round = swirl()
    const first = round[0]
    const last = round[round.length - 1]
    const depth = 1 - ARC - last.to[1]
    const vEnd = Math.sqrt(2 * depth * 24)
    const drop = ramp(last.to, [0, 1 - ARC], speedOf(last), vEnd)
    const bend = chain(arcPts(-ARC, 1 - ARC, ARC, 0, Math.PI / 2, 4), ((Math.PI / 2) * ARC) / (vEnd * 0.85))
    const segs: Seg[] = [
      ramp([-0.5, 0], first.from, ROLL, speedOf(first)),
      ...round,
      drop,
      ...bend,
      ramp([-ARC, 1], [-0.5, 1], ROLL * 1.4, ROLL),
    ]
    const fire = segTime(segs) - segTime(bend) - segs[segs.length - 1].dur - drop.dur
    return { cells, exit: { at: [-1, 1], dir: -1 }, lane: { segs, fire }, state: { color: seaColor(theme, color, ball.color) } }
  },
  draw: (p, s, { k, t, since, ink, bg, weight }) => {
    // The deck in, over the sea, to the rim.
    water(p, k, ink, bg, weight, -0.5, -RIM)
    rail(p, k, ink, weight, -0.5, -RIM)

    // The water, full to the brim and wound up round the drain: its top is the funnel's wall, which the ball goes
    // round on, from the rim on either side down to the drain's two edges.
    const wall = (from: 1 | -1) => {
      const first = from < 0 ? THROAT : [...THROAT].reverse()
      for (const [x, y] of first) p.vertex(from * x * k, y * k)
    }
    for (const side of [-1, 1] as const) {
      p.push()
      p.noStroke()
      p.fill(s.color)
      p.beginShape()
      for (const [x, y] of THROAT) p.vertex(side * x * k, y * k)
      p.vertex(side * RIM * k, TANK_FLOOR * k)
      p.endShape(p.CLOSE)
      p.pop()
    }
    // The far side of the funnel, seen into from a little above: the same water, paler, with the current's lines
    // running round it. They are the front of each turn only, and as wide as the funnel is there.
    p.push()
    p.noStroke()
    p.fill(mixHex(s.color, bg, 0.62))
    p.beginShape()
    wall(-1)
    wall(1)
    p.endShape(p.CLOSE)
    p.pop()
    outline(p, ink, weight)
    p.beginShape()
    wall(-1)
    p.endShape()
    p.beginShape()
    wall(1)
    p.endShape()
    for (const j of [0, 1, 2]) {
      const g = (((t * 0.9 + j) / 3) % 1 + 1) % 1
      const [half, y] = throatAt(g)
      const w = weight * 0.8 * Math.min(1, g / 0.15, (1 - g) / 0.15)
      if (w <= 0.05) continue
      outline(p, ink, w)
      p.arc(0, y * k, half * 2 * k, half * 2 * ASPECT * 1.6 * k, 0, Math.PI)
    }

    // The tank, and the drain pipe out of its floor: a wall a side, open under the pipe where the ball comes out.
    outline(p, ink, weight)
    for (const side of [-1, 1]) {
      p.beginShape()
      p.vertex(side * RIM * k, FLOOR * k)
      p.vertex(side * RIM * k, TANK_FLOOR * k)
      p.vertex(side * TUBE * k, TANK_FLOOR * k)
      p.vertex(side * TUBE * k, (1 - ARC) * k)
      p.endShape()
    }
    // The catch: a quarter-pipe onto the deck out, facing back. Its pad
    // gives as the ball comes round the bend, not at the fire, when the ball
    // is still at the top of the pipe.
    const squash = over(since, T_BEND - 0.04, T_BEND) * (1 - over(since, T_BEND + 0.1, T_BEND + 0.45))
    p.push()
    p.translate(0, 1 * k)
    catchBend(p, k, ink, weight, s.color, -1, ARC, squash)
    p.pop()
    water(p, k, ink, bg, weight, -0.5, 0.5, 1.37)
  },
})
