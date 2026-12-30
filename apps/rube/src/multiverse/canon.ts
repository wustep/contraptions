import { curveOn, disc, elbow, frame, line, oval, paint, type G, type Pt } from './kit'

/**
 * People as a tomb painter has them, who works to a rule: the head, the hips and the feet are seen from the side, and the
 * shoulders and the eye from in front. All of it is measured off the height. The shoulders are three tenths of that
 * across and the waist an eighth, a foot is a sixth, and a hand is long and flat, with the thumb held off it.
 *
 * The measures are taken from the copies that Nina and Norman de Garis Davies made on the spot at Thebes.
 */

/** Several shapes painted as one: the line goes round the outside of them all, and there is none where they meet. */
export function whole(g: G, fill: string, ink: string, lw: number, shapes: () => void): void {
  g.beginPath()
  shapes()
  paint(g, null, ink, lw * 2)
  paint(g, fill)
}
/** A bone, for a path of several: `ra` thick at one end of it, and `rb` at the other. */
export function bone(g: G, a: Pt, b: Pt, ra: number, rb = ra): void {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0])
  g.moveTo(a[0] - Math.sin(t) * ra, a[1] + Math.cos(t) * ra)
  g.arc(a[0], a[1], ra, t + Math.PI / 2, t + Math.PI * 1.5)
  g.arc(b[0], b[1], rb, t - Math.PI / 2, t + Math.PI / 2)
  g.closePath()
}
/** A leg, for a path of several: round the thigh, the knee, the calf and the ankle in one go. */
function leg(g: G, hip: Pt, knee: Pt, ankle: Pt, k: number): void {
  const part = (a: Pt, b: Pt, f: number, fore: number, back: number): [Pt, Pt] => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const [x, y] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
    return [[x + v * fore * k, y - u * fore * k], [x - v * back * k, y + u * back * k]]
  }
  const parts = [part(hip, knee, 0, 0.05, 0.05), part(hip, knee, 0.55, 0.045, 0.041), part(hip, knee, 0.95, 0.033, 0.029), part(knee, ankle, 0.34, 0.027, 0.036), part(knee, ankle, 0.72, 0.021, 0.024), part(knee, ankle, 1, 0.019, 0.02)]
  curveOn(g, [...parts.map(([fore]) => fore), ...parts.map(([, back]) => back).reverse()], true)
}
/** An open hand, `s` long, held out from the wrist the way `a`, with its thumb to one side. */
function hand(g: G, at: Pt, a: number, s: number, thumb: 1 | -1): void {
  const to = (d: number, q = 0): Pt => [at[0] + (Math.cos(a) * d - Math.sin(a) * q * thumb) * s, at[1] + (Math.sin(a) * d + Math.cos(a) * q * thumb) * s]
  bone(g, to(0), to(0.46), 0.17 * s, 0.2 * s)
  bone(g, to(0.46, -0.01), to(1.06, -0.07), 0.19 * s, 0.08 * s)
  bone(g, to(0.2, 0.08), to(0.62, 0.3), 0.09 * s, 0.055 * s)
}
/** A foot, `s` long and flat on the ground, by where the ankle is over it. */
export function foot(g: G, [x, y]: Pt, s: number, a = 0): void {
  const [c, n] = [Math.cos(a) * s, Math.sin(a) * s]
  curveOn(g, FOOT.map(([u, v]) => [x + u * c - v * n, y + u * n + v * c]), true)
}
const FOOT: Pt[] = [[-0.2, 0.13], [-0.12, -0.1], [0.11, -0.12], [0.28, 0.04], [0.56, 0.15], [0.74, 0.13], [0.83, 0.18], [0.8, 0.255], [0.6, 0.27], [0.4, 0.25], [0.24, 0.215], [0.06, 0.262], [-0.14, 0.262]]
/** How high an ankle is over the ground, for a foot of 1. */
const ANKLE = 0.265

export interface Sitter {
  /** From the sole to the crown, in cells. */
  h: number
  skin: string
  ink: string
  /** The line round them, in cells. */
  lw?: number
  /** How much stouter their arms and legs are than the rule: somebody small has to be, to be seen. */
  stout?: number
  /** A kilt, and what it is tied with. */
  kilt?: string
  sash?: string
  /** Or a gown, from the breast to the shin. */
  gown?: string
  /** Rows of beads round the neck, the widest first. */
  collar?: string[]
  /** Cut round, or down to the shoulders. Somebody with neither has a head of their own. */
  hair?: 'round' | 'long'
  /** A ribbon round it. */
  band?: string
  /** The white of an eye, for somebody large enough for it to be seen. */
  eye?: string
}
export type Step = readonly [x: number, y: number, tilt?: number]
export interface Attitude {
  /** Between the hips. */
  hip: Pt
  /** Which way they face. Somebody turning about is in between. */
  face?: number
  /** The way up from the hips: 0 is upright, and more leans the way they face. */
  lean?: number
  /** How square the shoulders are to us, of 1. */
  square?: number
  /** Where each palm is: the arm that is nearer, which is from the shoulder at the back, and then the other. */
  hands: [Pt, Pt]
  /** The way that each hand is held out, if it is open and not closed on something. */
  open?: [number?, number?]
  /** Which side of the hand its thumb is. */
  thumbs?: [1 | -1, 1 | -1]
  /** Which way each elbow goes: 1 is back, for an arm that hangs, and forward for one that is raised. */
  elbows?: [1 | -1, 1 | -1]
  /** The ground under each ankle, the nearer first, and how far a heel is off it. None, if they are in something up to the waist. */
  feet?: [Step, Step]
}

const [UPPER, FORE, THIGH, SHIN, PALM, SOLE] = [0.182, 0.165, 0.222, 0.235, 0.1, 0.165]
/** Half the height of a head. */
const R = 0.072

/** Everything inside is in heights, from between the hips, and facing right. */
export function figure(g: G, s: Sitter, p: Attitude, more?: (up: (x: number, y: number) => Pt, head: Pt, r: number) => void): void {
  const { skin, ink } = s
  const [way, side] = [(p.face ?? 1) < 0 ? -1 : 1, Math.abs(p.face ?? 1)]
  const lw = (s.lw ?? 0.02) / s.h
  const k = s.stout ?? 1
  // Somebody turning about comes square to us on the way, and is hardly any thinner for it.
  const [q, wide] = [1 - (1 - (p.square ?? 1)) * side, Math.max(0.75, side)]
  const [c, n] = [Math.cos(p.lean ?? 0), Math.sin(p.lean ?? 0)]
  const up = (x: number, y: number): Pt => [x * c - y * n, x * n + y * c]
  const here = ([x, y]: Step): Pt => [((x - p.hip[0]) * way) / s.h, (y - p.hip[1]) / s.h]
  // An angle is given as it is seen, and is the other way about for somebody facing left.
  const seen = (a: number) => (way < 0 ? Math.PI - a : a)

  frame(g, ...p.hip, 0, () => {
    const joints: [Pt, Pt] = [up(-0.106 * q, -0.318), up(0.106 * q, -0.318)]
    const arms = ([0, 1] as const).map((i) => {
      const [palm, a] = [here(p.hands[i]), p.open?.[i]]
      const wrist: Pt = a === undefined ? palm : [palm[0] - Math.cos(seen(a)) * PALM * 0.42, palm[1] - Math.sin(seen(a)) * PALM * 0.42]
      const bent = elbow(joints[i], wrist, UPPER, FORE, p.elbows?.[i] ?? 1)
      return () => {
        bone(g, joints[i], bent, 0.032 * k, 0.024 * k)
        bone(g, bent, wrist, 0.024 * k, 0.017 * k)
        if (a === undefined) bone(g, wrist, wrist, 0.028 * k)
        else hand(g, wrist, seen(a), PALM * Math.sqrt(k), ((p.thumbs?.[i] ?? 1) * way) as 1 | -1)
      }
    })
    // No line where an arm goes into its shoulder.
    const join = (i: 0 | 1, within: () => void) => {
      g.save()
      g.beginPath()
      within()
      g.clip()
      disc(g, ...joints[i], 0.034 * k + lw)
      paint(g, skin)
      g.restore()
    }
    const trunk = () => curveOn(g, TRUNK.map(([x, y, w]) => up(w ? x * q : x, y)), true)

    whole(g, skin, ink, lw, arms[1])
    const knees: Pt[] = []
    if (p.feet) for (const i of [1, 0] as const) {
      const step = here(p.feet[i])
      const ankle: Pt = [step[0], step[1] - ANKLE * SOLE]
      const top: Pt = [i ? 0.016 : -0.014, 0]
      const knee = (knees[i] = elbow(top, ankle, THIGH, SHIN, -1))
      whole(g, skin, ink, lw, () => {
        // There is only as much leg to somebody in a gown as comes out from under it.
        if (s.gown) bone(g, [ankle[0], ankle[1] - 0.06], ankle, 0.02 * k)
        else leg(g, top, knee, ankle, k)
        foot(g, ankle, SOLE, p.feet![i][2] ?? 0)
      })
    }
    const head = up(0.012, -0.436)
    whole(g, skin, ink, lw, () => {
      trunk()
      bone(g, up(-0.002, -0.33), [head[0] - R * 0.1, head[1] + R * 0.4], 0.031, 0.03)
      if (s.hair) curveOn(g, FACE.map(([x, y]) => [head[0] + x * R, head[1] + y * R]), true)
    })
    join(1, arms[1])

    // What they have on.
    if (s.gown && p.feet) {
      const at = p.feet.map(here)
      const [fore, back] = [Math.max(at[0][0], at[1][0]) + 0.05, Math.min(at[0][0], at[1][0]) - 0.05]
      const hem = Math.max(at[0][1], at[1][1]) - 0.085
      whole(g, s.gown, ink, lw, () => {
        g.moveTo(...up(-0.08 * q, -0.238))
        curveTo(g, [up(-0.08 * q, -0.238), up(0.01, -0.228), up(0.09 * q, -0.244), up(0.067, -0.12), [0.08, 0.0], [fore, hem]])
        g.lineTo(back, hem)
        curveTo(g, [[back, hem], [-0.083, 0.0], up(-0.066, -0.11), up(-0.08 * q, -0.238)])
        g.closePath()
      })
    }
    if (s.kilt && knees.length) {
      // As wide at the hem as the legs in it are apart.
      const at = knees.map(([x, y]) => x * Math.min(1, 0.14 / Math.max(0.05, y)))
      const [fore, back] = [Math.max(...at) + 0.06, Math.min(...at) - 0.058]
      whole(g, s.kilt, ink, lw, () => {
        g.moveTo(...up(-0.063, -0.09))
        g.lineTo(...up(0.062, -0.09))
        g.quadraticCurveTo(0.09 + fore * 0.12, 0.0, fore, 0.148)
        g.lineTo(back, 0.138)
        g.quadraticCurveTo(-0.098 + back * 0.08, 0.0, ...up(-0.063, -0.09))
        g.closePath()
      })
      // The end of it, that is brought round and tucked in.
      g.beginPath()
      g.moveTo(...up(-0.03, -0.075))
      g.quadraticCurveTo(fore * 0.62, 0.02, fore * 0.66, 0.144)
      paint(g, null, ink, lw * 0.7)
      if (s.sash) line(g, s.sash, 0.034, up(-0.056, -0.083), up(0.055, -0.083))
    }
    if (s.collar) {
      g.save()
      g.beginPath()
      trunk()
      g.clip()
      const [x, y] = up(0, -0.378)
      disc(g, x, y, 0.082 + lw)
      paint(g, ink)
      s.collar.forEach((hue, i) => { disc(g, x, y, 0.082 - i * 0.02); paint(g, hue) })
      g.restore()
    }
    if (s.hair) frame(g, ...head, 0, () => {
      g.beginPath()
      curveOn(g, s.hair === 'long' ? LONG : ROUND, true)
      paint(g, ink)
      if (s.band) line(g, s.band, 0.22, [-1.02, -0.3], [0.7, -0.56])
      eye(g, ink, s.eye)
    }, R)
    more?.(up, head, R)
    whole(g, skin, ink, lw, arms[0])
    join(0, trunk)
  }, way * wide * s.h, s.h)
}
/** An eye, in heads: from in front, though the face is from the side. */
export function eye(g: G, ink: string, white?: string): void {
  oval(g, 0.46, -0.12, 0.28, 0.14)
  paint(g, white ?? ink, white ? ink : null, 0.08)
  if (!white) return
  disc(g, 0.5, -0.12, 0.11)
  paint(g, ink)
  line(g, ink, 0.09, [0.18, -0.1], [-0.12, -0.03])
}
/** A curve on from where a path has got to, which is the first of its points. */
export function curveTo(g: G, pts: Pt[]): void {
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1])
  }
}

/** Up the back, across the shoulders, and down the front. Those marked are as wide as the shoulders are square. */
const TRUNK: [number, number, 1?][] = [
  [-0.062, 0.03], [-0.069, -0.03], [-0.057, -0.1], [-0.072, -0.2], [-0.112, -0.276, 1], [-0.137, -0.32, 1], [-0.106, -0.35, 1], [-0.03, -0.364],
  [0.03, -0.364], [0.106, -0.35, 1], [0.137, -0.32, 1], [0.112, -0.276, 1], [0.076, -0.2], [0.057, -0.1], [0.067, -0.03], [0.058, 0.03],
]
/** The rest is in heads, from the middle of one: a face, and the hair round it. */
export const FACE: Pt[] = [[-0.5, 1.0], [-0.72, 0.4], [-0.85, -0.2], [-0.5, -0.8], [0.15, -0.98], [0.66, -0.74], [0.83, -0.34], [0.85, -0.1], [1.14, 0.2], [0.96, 0.33], [1.0, 0.49], [0.9, 0.65], [0.79, 0.9], [0.4, 0.98], [0.1, 1.05]]
const ROUND: Pt[] = [[0.62, -0.8], [0.2, -1.14], [-0.5, -1.1], [-1.04, -0.5], [-1.1, 0.25], [-0.86, 0.9], [-0.46, 0.98], [-0.26, 0.42], [-0.06, -0.02], [0.28, -0.34], [0.58, -0.46]]
const LONG: Pt[] = [[0.62, -0.8], [0.2, -1.14], [-0.52, -1.1], [-1.1, -0.45], [-1.26, 0.6], [-1.32, 1.95], [-0.95, 2.2], [-0.2, 2.1], [-0.04, 1.2], [-0.06, 0.3], [0.28, -0.3], [0.58, -0.46]]
/** The head of a jackal, on somebody who is otherwise a man: the ears, the long nose, and a wig down to the shoulder. */
export const JACKAL: Pt[] = [[-0.2, 1.95], [-1.0, 2.1], [-1.24, 1.0], [-0.95, 0.0], [-0.7, -0.7], [-0.72, -1.7], [-0.52, -2.5], [-0.2, -1.6], [-0.06, -1.0], [0.06, -1.6], [0.32, -2.35], [0.5, -1.5], [0.5, -0.78], [0.9, -0.45], [1.5, -0.2], [2.15, 0.05], [2.2, 0.32], [1.7, 0.5], [1.0, 0.62], [0.45, 0.9], [0.1, 1.2]]
