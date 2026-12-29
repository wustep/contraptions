import { TAU, curve, disc, elbow, line, paint, poly, ramp01, smooth, type G, type Live, type Pt } from './kit'

/**
 * People, of the kind every school but one has in it: a head, a trunk, two bent arms and two bent legs. A realm dresses
 * them. Hands and feet are put where they are wanted, and the elbows and knees follow.
 */
export interface Build {
  /** Head to heel, in cells. */
  h: number
  skin: string
  /** How thick an arm is. */
  limb: number
  /** The trunk's colour, if it is not skin. */
  cloth?: string
  trunk?: number
  head?: number
  /** False for somebody whose legs are drawn some other way. */
  legs?: boolean
  /** A line round each leg, so one shows across the other in a woodcut. */
  legInk?: string
}

export interface Pose {
  /** Between the hips, and the way up from there: 0 is upright, more leans the way it faces. */
  hip: Pt
  lean?: number
  hands: [Pt, Pt]
  feet: [Pt, Pt]
  face?: 1 | -1
  /** Or, for somebody turning round, how far: the pose is given as it is facing right, at 1, and -1 is the same facing left. */
  turn?: number
  /** How far to either side the hands and feet are seen as the shoulders come round. */
  spread?: number
  /** Which way the elbows bend. */
  bend?: 1 | -1
  /** For both arms raised to either side of the head. */
  farBend?: 1 | -1
}

export function person(g: G, b: Build, p: Pose, dress?: (neck: Pt, head: Pt, r: number, turn: number) => void): void {
  const face = p.turn === undefined ? p.face ?? 1 : 1
  const a = (p.lean ?? 0) * face
  const trunk = b.h * 0.33
  const neck: Pt = [p.hip[0] + Math.sin(a) * trunk, p.hip[1] - Math.cos(a) * trunk]
  const r = b.head ?? b.h * 0.085
  const head: Pt = [neck[0] + Math.sin(a) * r * 1.5 + face * r * 0.2, neck[1] - Math.cos(a) * r * 1.5]
  const leg = b.h * 0.26
  const arm = b.h * 0.21
  const bend = (p.bend ?? face) as 1 | -1
  // Somebody coming about is as thick as ever: it is only how far out from the middle everything is that changes.
  const round = (q: Pt, out = 0): Pt => (p.turn === undefined ? q : [p.hip[0] + (q[0] - p.hip[0]) * p.turn + out, q[1]])
  const spread = p.spread ?? 0
  // An arm comes from the shoulder, which is a little way down from the neck, and has a hand at the end of it.
  const from: Pt = [neck[0] - Math.sin(a) * trunk * 0.1, neck[1] + Math.cos(a) * trunk * 0.1]
  const reach = (hand: Pt, out: number, side = bend) => {
    line(g, b.skin, b.limb, round(from, out * 0.5), round(elbow(from, hand, arm, arm, side), out * 1.4), round(hand, out))
    disc(g, ...round(hand, out), b.limb * 0.68)
    paint(g, b.skin)
  }
  // The far side first.
  reach(p.hands[1], -spread, p.farBend)
  if (b.legs !== false) for (const i of [1, 0]) {
    const f = p.feet[i]
    const out = i ? spread : -spread
    const knee = round(elbow(p.hip, f, leg, leg, (-face) as 1 | -1), out * 0.7)
    const ankle = round(f, out)
    const toe = round([f[0] + face * b.h * 0.07, f[1]], out)
    if (b.legInk) {
      line(g, b.legInk, b.limb * 1.25 + 0.045, round(p.hip), knee, ankle)
      line(g, b.legInk, b.limb * 0.8 + 0.03, ankle, toe)
    }
    line(g, b.skin, b.limb * 1.25, round(p.hip), knee, ankle)
    line(g, b.skin, b.limb * 0.8, ankle, toe)
  }
  line(g, b.cloth ?? b.skin, b.trunk ?? b.limb * 2.1, round(p.hip), round(neck))
  disc(g, ...round(head), r)
  paint(g, b.skin)
  dress?.(round(neck), round(head), r, p.turn ?? face)
  reach(p.hands[0], spread)
}

/** Two feet walking on the flat under `x`, `f` of the way through a pair of steps. */
export function stride(x: number, y: number, f: number, step: number, lift = 0.35): [Pt, Pt] {
  const foot = (o: number): Pt => {
    const s = (((f + o) % 1) + 1) % 1
    return s < 0.5 ? [x + step * (0.5 - s * 2), y] : [x + step * ((s - 0.5) * 2 - 0.5), y - Math.sin((s - 0.5) * TAU) * step * lift]
  }
  return [foot(0), foot(0.5)]
}

/** How wide to draw a creature that is turning round, from 1 through to -1: seen from in front on the way, and nobody is as thin as a line. For a `person`, there is `turn`. */
export const facing = (a: number): number => (a < 0 ? -1 : 1) * Math.max(0.3, Math.abs(a))

/** What goes up with a ball from `a` to `b` and is back for the next: 0 at the foot, 1 at the head. */
export function shuttle(l: Live, a: number, b: number): number {
  const s = l.since(a)
  const d = b - a
  return s < d ? s / d : 1 - smooth(Math.min(1, (s - d) / Math.max(0.05, l.T - d)))
}

/** Which way somebody faces who takes a ball from `a` to `b` and goes back for the next: 1 on the way there and -1 on the way back, coming about in the `q` seconds after the one and before the other. */
export function about(l: Live, a: number, b: number, q = 0.24): number {
  const over = l.since(a) - (b - a)
  if (over < 0) return 1
  const left = l.until(a)
  // There has to be time for both, however short the way back is.
  q = Math.min(q, (l.T - (b - a)) / 2)
  return left < q ? Math.cos((left / q) * Math.PI) : Math.cos(ramp01(over, 0, q) * Math.PI)
}

/** Numbers that are known at some moments, each given as the moment and then the numbers: what they are at `t`, eased from one to the next. */
export function posed(t: number, keys: readonly (readonly number[])[]): number[] {
  let i = 0
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++
  const [a, b] = [keys[i], keys[i + 1]]
  const f = smooth(ramp01(t, a[0], b[0]))
  return a.slice(1).map((q, k) => q + (b[k + 1] - q) * f)
}

/** A star of `n` points. */
export function star(g: G, x: number, y: number, r0: number, r1: number, n: number, a = 0, jitter?: (i: number) => number): G {
  const pts: Pt[] = []
  for (let i = 0; i < n * 2; i++) {
    const r = (i % 2 ? r0 : r1) * (jitter ? jitter(i) : 1)
    const th = a + (i / (n * 2)) * TAU
    pts.push([x + Math.cos(th) * r, y + Math.sin(th) * r])
  }
  return poly(g, pts)
}

/** From `a` to `d`, setting out for `b` and coming in from `c`. */
export const cubic = (a: Pt, b: Pt, c: Pt, d: Pt) => (f: number): Pt => {
  const u = 1 - f
  const [p, q, r, s] = [u * u * u, 3 * u * u * f, 3 * u * f * f, f * f * f]
  return [a[0] * p + b[0] * q + c[0] * r + d[0] * s, a[1] * p + b[1] * q + c[1] * r + d[1] * s]
}

/** Something that tapers, or swells: along `at` from 0 to 1, and as thick as `w` says all the way. One closed path, with its corners off if it is `soft`. */
export function taper(g: G, at: (f: number) => Pt, w: (f: number) => number, n = 18, soft = false): G {
  const mid: Pt[] = []
  for (let i = 0; i <= n; i++) mid.push(at(i / n))
  const near: Pt[] = []
  const far: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const [ax, ay] = mid[Math.max(0, i - 1)]
    const [bx, by] = mid[Math.min(n, i + 1)]
    const d = Math.hypot(bx - ax, by - ay) || 1
    const h = w(i / n) / 2
    near.push([mid[i][0] - ((by - ay) / d) * h, mid[i][1] + ((bx - ax) / d) * h])
    far.push([mid[i][0] + ((by - ay) / d) * h, mid[i][1] - ((bx - ax) / d) * h])
  }
  return (soft ? curve : poly)(g, [...near, ...far.reverse()], true)
}
