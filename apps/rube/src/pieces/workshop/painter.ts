import { outline, solid } from '../../../../../src/core/draw'
import { lerp } from '../../../../../src/core/ease'
import { FLOOR, R, ROLL, arrive, arriveAt, definePiece, gallows, over, rail, ramp, wait, type BallChange, type Lane } from '../../parts'

/**
 * A paint booth. A pot on a gallows over the line feeds two nozzles that
 * hang either side of the rail. The ball rolls onto the plate under them
 * and stops; its weight opens the valve; the nozzles spray, a fan of paint
 * from each onto its shoulders, and the ball turns the new colour as it
 * lands — for good. The valve shuts and it rolls on.
 *
 * Pot, valve, nozzles, plate: one of each job. A dryer horn on the post, a
 * swarm of droplets, drips and a puddle were four more things to look at
 * while the one thing that matters, the ball changing colour, went on
 * underneath.
 */
const NOZZLE_Y = -0.28
const ARRIVE = arriveAt(0)
/** The plate's sink opens the valve; the spray runs this long; the valve shuts, and the ball goes. */
const OPEN = 0.06
const SPRAY = 0.45
const GO = SPRAY + 0.13
const FIRE = ARRIVE + OPEN
/** The paint takes over the middle of the spray. */
const PAINT_AT = 0.05
const PAINT_OVER = 0.32
const POST_X = -0.42
/** The nozzles hang this far either side, each tipped in to look at the middle of the ball. */
const NOZZLE_X = 0.24
const NOZZLE_LEN = 0.11
const TILT = Math.atan2(NOZZLE_X, -NOZZLE_Y)

/** Half the width of a nozzle's fan `d` out from it: as wide as the ball by the time it gets there. */
const fan = (d: number): number => lerp(0.025, R * 0.92, over(d, NOZZLE_LEN, Math.hypot(NOZZLE_X, NOZZLE_Y)))

export const painter = definePiece<{ color: string; paint: string }>({
  name: 'painter',
  dynamic: true,
  weight: 0.9,
  place: ({ rng, color, fits, theme, ball }) => {
    if (!fits([[0, 0]], [1, 0])) return null
    // The paint is never the colour the ball arrives in; with nothing else to offer, the booth stays out of the map.
    const pool = theme.colors.filter((c) => c !== ball.color)
    if (!pool.length) return null
    const paint = rng.pick(pool)
    const lane: Lane = {
      segs: [...arrive([-0.5, 0], [0, 0.02]), wait([0, 0.02], OPEN + GO), ramp([0, 0.02], [0.5, 0], 0.6, ROLL)],
      fire: FIRE,
    }
    const changes: BallChange[] = [{ at: FIRE + PAINT_AT, color: paint, over: PAINT_OVER }]
    return { cells: [[0, 0]], exit: { at: [1, 0], dir: 1 }, lane, state: { color, paint }, changes }
  },
  draw: (p, s, { k, t, since, ink, weight }) => {
    const pressed = t < ARRIVE ? 0 : since < GO ? over(t, ARRIVE, FIRE) : 1 - over(since, GO, GO + 0.12)

    // The rail either side of the plate, and the plate, which sinks under the ball.
    rail(p, k, ink, weight, -0.5, -0.16)
    rail(p, k, ink, weight, 0.16, 0.5)
    solid(p, ink, weight, s.color)
    p.rect(0, (FLOOR + 0.01 + pressed * 0.03) * k, 0.3 * k, 0.05 * k)
    outline(p, ink, weight)
    p.line(0, (FLOOR + 0.035 + pressed * 0.03) * k, 0, 0.5 * k)

    // The gallows, the pot of paint hung under it, and the pipes out of its
    // sides down to the nozzles. (Stood on the beam, the pot rose a fifth
    // of a cell into the cell above; hung under it there is no room for the
    // label it wore, and the pot is all paint.)
    gallows(p, k, ink, weight, POST_X, 0.3, POST_X)
    solid(p, ink, weight, s.paint)
    p.rect(0, -0.425 * k, 0.3 * k, 0.13 * k, 0.02 * k)
    outline(p, ink, weight)
    for (const side of [-1, 1]) {
      p.line(side * 0.15 * k, -0.41 * k, side * NOZZLE_X * k, -0.41 * k)
      p.line(side * NOZZLE_X * k, -0.41 * k, side * NOZZLE_X * k, NOZZLE_Y * k)
    }
    // The valve on the pot's outlet: a tap that turns while the plate is down.
    const open = since < 0 ? 0 : since < SPRAY ? Math.min(1, over(since, 0, 0.06)) : 1 - over(since, SPRAY, SPRAY + 0.08)
    p.push()
    p.translate(0, -0.345 * k)
    p.rotate((Math.PI / 2) * open)
    solid(p, ink, weight, s.color)
    p.rect(0, 0, 0.09 * k, 0.03 * k, 0.01 * k)
    p.pop()
    // The spray: a flat fan of paint out of each nozzle while the valve is open, onto the ball, which is in front of
    // it. It reaches out as the valve opens and falls away from the nozzle as it shuts.
    const reach = over(since, 0, 0.07)
    const spent = over(since, SPRAY - 0.07, SPRAY)
    if (reach > 0 && spent < 1) {
      const far = Math.hypot(NOZZLE_X, NOZZLE_Y)
      const from = lerp(NOZZLE_LEN - 0.01, far, spent)
      const to = lerp(NOZZLE_LEN - 0.01, far, reach)
      p.noStroke()
      p.fill(s.paint)
      for (const side of [-1, 1]) {
        p.push()
        p.translate(side * NOZZLE_X * k, NOZZLE_Y * k)
        p.rotate(side * TILT)
        p.quad(-fan(from) * k, from * k, fan(from) * k, from * k, fan(to) * k, to * k, -fan(to) * k, to * k)
        p.pop()
      }
    }
    // The nozzles, tipped in at the ball.
    for (const side of [-1, 1]) {
      p.push()
      p.translate(side * NOZZLE_X * k, NOZZLE_Y * k)
      p.rotate(side * TILT)
      solid(p, ink, weight, s.color)
      p.rect(0, (NOZZLE_LEN / 2 - 0.02) * k, 0.09 * k, NOZZLE_LEN * k, 0.012 * k)
      p.pop()
    }
  },
})
