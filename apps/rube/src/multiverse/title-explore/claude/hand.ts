import type { Pt } from '../../kit'

/**
 * The name in joined-up writing, as it is taught: one line for each word, with the pen going back over what it has
 * written where a hand would. The line is what the ball in the pen goes along, so it is kept as points, evenly spaced.
 *
 * Up is up here, and one is the height of an x; the writing is upright until it is leant over at the end.
 */

/** Where the line goes through, and which way it is going: in degrees, up from the right. Two, where it turns back. */
type Knot = [x: number, y: number, into: number, out?: number]

/** A letter begins where the one before it leaves off, which is on the line, or at the top after a b and a v. */
const LETTERS: Record<string, Knot[]> = {
  b: [[0.8, 1.55, 84], [0.6, 2.12, 180], [0.38, 1.6, -91], [0.4, 0.42, -89], [0.78, 0, 0], [1.2, 0.52, 91], [0.98, 1, 150, -52], [1.3, 0.8, 0], [1.56, 0.87, 24]],
  l: [[0.8, 1.55, 84], [0.6, 2.12, 180], [0.38, 1.6, -91], [0.4, 0.4, -89], [0.78, 0, 0]],
  u: [[0.6, 1, 70, -91], [0.6, 0.38, -90], [0.96, 0, 0], [1.32, 0.42, 68], [1.46, 1, 86, -91], [1.46, 0.38, -89], [1.82, 0, 0]],
  e: [[0.76, 0.66, 80], [0.52, 1.01, 180], [0.17, 0.5, -90], [0.62, 0, 0]],
  a: [[0.5, 1.02, 0], [0.88, 0.84, -46, 134], [0.5, 1.02, 180], [0.06, 0.48, -90], [0.42, 0, 0], [0.82, 0.42, 66], [0.96, 1, 84, -91], [0.96, 0.38, -89], [1.34, 0, 0]],
  m: [[0.42, 1.01, 0], [0.64, 0.7, -90], [0.64, 0, -90, 90], [0.72, 0.52, 76], [1.08, 1.01, 0], [1.3, 0.7, -90], [1.3, 0, -90, 90], [1.38, 0.52, 76], [1.74, 1.01, 0], [1.98, 0.68, -90], [1.98, 0.38, -90], [2.36, 0, 0]],
  t: [[0.64, 1.62, 80, -91], [0.64, 0.38, -90], [1.02, 0, 0]],
  i: [[0.6, 1, 72, -91], [0.6, 0.38, -90], [0.96, 0, 0]],
  v: [[0.52, 1.01, 0], [0.74, 0.62, -84], [1.06, 0, 0], [1.42, 0.6, 86], [1.28, 1, 140, -56], [1.62, 0.7, -8]],
  r: [[0.52, 1.14, 68, -56], [0.78, 0.92, -6], [1.04, 0.62, -90], [1.04, 0.38, -90], [1.42, 0, 0]],
  s: [[0.62, 1.16, 62, -80], [0.92, 0.42, -88], [0.56, 0, 180], [0.26, 0.2, 124, -52], [0.6, 0, 4], [1.04, 0.02, 6]],
  // The way out at the end of a word.
  '.': [[0.42, 0.34, 58]],
}
/** An e that is come at from the top. */
const FALLEN: Record<string, Knot[]> = {
  e: [[0.34, 0.74, 32], [0.52, 0.92, 90], [0.36, 1.02, 180], [0.02, 0.5, -90], [0.46, 0, 0]],
}
/** How far it leans. */
const LEAN = 0.27
/** How far apart the points are. */
export const STEP = 0.02

const rad = (a: number) => (a * Math.PI) / 180
/** How long the arms of a curve are, from the angles it leaves and comes in at: Hobby's, as in METAFONT. */
const arm = (a: number, b: number) => (2 + Math.SQRT2 * (Math.sin(a) - Math.sin(b) / 16) * (Math.sin(b) - Math.sin(a) / 16) * (Math.cos(a) - Math.cos(b))) / (3 * (1 + 0.618 * Math.cos(a) + 0.382 * Math.cos(b)))

/** A word from its first point: the points along it, `STEP` apart, and where each of its letters begins. */
export function write(word: string, begin: Knot): { points: Pt[]; from: number[] } {
  const knots: Knot[] = [begin]
  const starts: number[] = []
  for (const c of word) {
    const [x, y] = knots[knots.length - 1]
    starts.push(knots.length - 1)
    for (const [kx, ky, ...a] of (knots.length > 1 && y > 0.5 && FALLEN[c]) || LETTERS[c]) knots.push([x + kx, ky, ...a] as Knot)
  }
  const points: Pt[] = []
  const from: number[] = []
  let left = 0
  for (let n = 1; n < knots.length; n++) {
    const s = starts.indexOf(n - 1)
    if (s >= 0) from[s] = points.length
    const [x0, y0, a0, b0 = a0] = knots[n - 1]
    const [x1, y1, a1] = knots[n]
    const d = Math.hypot(x1 - x0, y1 - y0)
    const chord = Math.atan2(y1 - y0, x1 - x0)
    const [t, p] = [rad(b0) - chord, chord - rad(a1)]
    const [u, v] = [arm(t, p) * d, arm(p, t) * d]
    const c = [[x0, y0], [x0 + Math.cos(rad(b0)) * u, y0 + Math.sin(rad(b0)) * u], [x1 - Math.cos(rad(a1)) * v, y1 - Math.sin(rad(a1)) * v], [x1, y1]].map(([x, y]) => [x + y * LEAN, y])
    let was = c[0]
    for (let i = 1; i <= 60; i++) {
      const f = i / 60
      const q = 1 - f
      const at = [0, 1].map((z) => q * q * q * c[0][z] + 3 * q * q * f * c[1][z] + 3 * q * f * f * c[2][z] + f * f * f * c[3][z])
      const long = Math.hypot(at[0] - was[0], at[1] - was[1])
      for (; left <= long; left += STEP) points.push([was[0] + ((at[0] - was[0]) * left) / (long || 1), was[1] + ((at[1] - was[1]) * left) / (long || 1)])
      left -= long
      was = at
    }
  }
  return { points, from }
}
