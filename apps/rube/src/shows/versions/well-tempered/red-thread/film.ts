import { LAST, PRELUDE, fugueBar, preludeBar } from './music'
import { keyed, over } from './calc'
import { CROWN, LIFTS, OPEN, OPENS, STEP, hang } from './machine'
import { lin, mixRgb, type Rgb } from './palette'

/**
 * One take. The camera stays on its side of the room and the loom turns to it, so the light and the wall never move:
 * what changes is how near it is, how high, and which face of the work it is shown.
 */
export interface Shot {
  /** The loom's turn, radians. */
  yaw: number
  /** What the frame is centred on. */
  at: [number, number, number]
  /** How much of the world a 16:9 frame is tall, at that point. */
  tall: number
  /** The camera's height over it, as an angle: above looking down is positive. */
  pitch: number
  /** The camera's step to the side, as an angle. */
  pan: number
  /** How open the lens is. */
  lens: number
}

const P = preludeBar
const F = fugueBar
const E = PRELUDE.last

/** The loom's turn, as the thread that faces the camera. */
const facing = keyed([
  // The letting hand is followed round, a little to the left of the middle, and then let run ahead as the frame opens.
  [0, 14], [3.4, 13], [P(2) + 1, 9], [P(5), 42], [P(8), 80], [P(12), 108], [P(15), 136], [P(18), 160], [P(21), 170], [P(24), 190], [P(29), 232], [P(33), 266], [E, 282],
  // On round to the face the alto begins on.
  [F(1) - 1.6, 312], [F(2) + 2, 312], [F(6), 320], [F(8), 342], [F(11), 376], [F(14), 402], [F(15) + 2, 432], [F(16) + 2, 446], [F(19), 512], [F(22), 560], [F(24), 588],
  [F(26), 604], [LAST, 612], [LIFTS + 1, 624 + 96], [OPENS, 720],
])

/** How near it is. Kept by its logarithm, so coming in is as steady at the end as at the start. */
const TALL: [number, number][] = [
  [0, 9.6], [3.3, 9.3], [P(3), 2.9], [P(4), 3.0], [P(6), 5.0], [P(8), 4.3], [P(12), 3.7], [P(14) + 1, 7.0], [P(18), 5.6], [P(21), 4.4], [P(24), 4.3], [P(28), 9.5], [P(31), 10.6], [E, 16.2], [E + 0.8, 16.4],
  [F(1) + 0.4, 2.45], [F(2), 2.3], [F(4), 3.1], [F(7), 4.4], [F(10), 6.4], [F(13), 5.2], [F(14) + 1.2, 4.4], [F(15) + 2, 2.9], [F(16) + 2, 3.0], [F(18) + 1, 4.7], [F(20), 5.2], [F(22), 6.6], [F(24), 9.0], [F(26), 15], [LAST + 1.5, 17], [LIFTS, 18], [OPEN + 0.4, 29],
]
const near = keyed(TALL.map(([t, v]) => [t, Math.log(v)]))
const tall = (t: number): number => Math.exp(near(t))

const low = hang(60)
/** Down to the fell as the frame closes on it, the one with the other, so the fell itself hardly moves in the picture. */
const INTO = [0.25, 0.45, 0.65, 0.85].map((f): [number, number] => {
  const at = E + 0.8 + (F(1) - 0.4 - E) * f
  return [at, 0.4 + (2.6 * (tall(at) - 2.45)) / (16.4 - 2.45)]
})
const y = keyed([
  [0, 1.5], [3.3, 1.35], [P(3), low + 0.7], [P(4), low + 0.8], [P(6), 0.8], [P(8), CROWN - 1.1], [P(12), CROWN - 0.9], [P(14) + 1, 3.0], [P(18), 3.5], [P(21), -2.5], [P(24), -2.8], [P(28), 0.45], [P(31), 0.8], [E, 3.0], [E + 0.8, 3.0],
  ...INTO, [F(1) + 0.4, 0.4], [F(2), 0.36], [F(4), 0.36], [F(7), 0.1], [F(10), -0.7], [F(13), -1.9], [F(14) + 1.2, -1.6], [F(15) + 2, 0.32], [F(16) + 2, 0.32], [F(18) + 1, -0.3], [F(20), -0.35], [F(22), 0.2], [F(24), -0.4], [F(26), -2.6], [LAST + 1.5, -3.2], [LIFTS, -3.2], [OPEN + 0.4, -6.75],
])

const x = keyed([[0, 0.1], [P(4), 0], [F(23), 0], [F(26), 1.0], [LAST + 1.5, 3.0], [LIFTS, 3.4], [OPEN + 0.4, 9.2]])
/** How far forward the point is: the near face when close, the loom's middle when it is all in the frame. */
const z = keyed([[0, 3.1], [P(6), 3.1], [P(8), 1.8], [P(12), 2.0], [P(14) + 1, 0], [P(18), 0], [P(21), 3.1], [P(24), 3.1], [P(29), 0.6], [E, 0], [F(1) - 1.4, 3.3], [F(23), 3.1], [F(26), 0.4], [LAST, 0], [OPEN, 3.2]])
const pitch = keyed([
  [0, 0.02], [P(5), 0.03], [P(8), 0.24], [P(12), 0.12], [P(14) + 1, -0.5], [P(18), -0.78], [P(21), -0.12], [P(24), -0.10], [P(28), 0.02], [P(31), 0.12], [E, 0.08],
  [F(1) - 1.4, 0.10], [F(4), 0.12], [F(8), 0.18], [F(10), 0.10], [F(13), 0.0], [F(14) + 1.2, 0.05], [F(15) + 2, 0.20], [F(16) + 2, 0.26], [F(18) + 1, 0.50], [F(20), 0.50], [F(22), 0.22], [F(24), 0.08], [LAST, 0.02], [OPEN, 0],
])
const pan = keyed([[0, 0.10], [P(9), -0.10], [P(19), 0.12], [E, 0], [F(3), -0.10], [F(12), 0.10], [F(20), -0.06], [LAST, 0], [OPEN, 0]])
const lens = keyed([[0, 0.028], [P(6), 0.03], [P(8), 0.012], [P(14) + 1, 0], [P(18), 0], [P(21), 0.02], [P(24), 0.02], [P(28), 0.012], [E, 0], [F(1) - 1.4, 0.026], [F(20), 0.03], [F(24), 0.012], [LAST, 0]])

export function shotAt(t: number): Shot {
  return { yaw: -facing(t) * STEP, at: [x(t), y(t), z(t)], tall: tall(t), pitch: pitch(t), pan: pan(t), lens: lens(t) }
}

/* ------------------------------------------------------------------- the light */

export interface Light {
  sun: [number, number, number]
  key: Rgb
  fill: Rgb
  floor: Rgb
  wall: Rgb
  /** The pool on the wall: its middle, its size, and how much of the wall's light is outside it. */
  pool: [number, number, number, number]
  /** How much of the far side the air takes. */
  fog: number
  /** How dark the loom's shadow on the wall is. */
  cast: number
}

/**
 * One window's light, coming up. The prelude begins before it is day, with just enough to find a thread by; the warp is
 * finished as the room begins to show; the fugue is woven through the morning, and what is hung up at the end is seen
 * by plain daylight.
 */
const day = keyed([[0, 0], [P(8), 0.12], [P(20), 0.24], [P(28), 0.36], [E, 0.42], [F(1), 0.42], [F(7), 0.52], [F(14), 0.60], [F(19), 0.74], [F(24), 0.86], [LAST, 0.95], [OPEN, 1]])

const WALLS: [number, Rgb][] = [[0, lin('#14181D')], [0.2, lin('#20272E')], [0.4, lin('#3A444D')], [0.6, lin('#5E6A72')], [0.8, lin('#8B9292')], [1, lin('#B5B3A8')]]
const ramp = (stops: [number, Rgb][], f: number): Rgb => {
  let i = 0
  while (i < stops.length - 2 && stops[i + 1][0] < f) i++
  return mixRgb(stops[i][1], stops[i + 1][1], Math.max(0, Math.min(1, (f - stops[i][0]) / (stops[i + 1][0] - stops[i][0]))))
}

export function lightAt(t: number): Light {
  const f = day(t)
  const up = over(t, -0.6, 2.6)
  const k = (0.90 + 0.10 * f) * up
  const s = [-0.52 + 0.05 * f, 0.50 + 0.08 * f, 0.72]
  const l = Math.hypot(...s)
  const amb = (0.10 + 0.30 * f) * up
  return {
    sun: [s[0] / l, s[1] / l, s[2] / l],
    key: [k * 1.06, k, k * (0.90 + 0.05 * f)],
    fill: [amb * 0.92, amb * 1.0, amb * 1.12],
    floor: [amb * 0.52, amb * 0.52, amb * 0.52],
    wall: ramp(WALLS, f).map((v) => v * up) as Rgb,
    pool: [-3 + 3 * f, 3 - 6 * f, 13 + 22 * f, 0.34 + 0.42 * f],
    fog: 0.72 - 0.12 * f,
    cast: 0.55,
  }
}
